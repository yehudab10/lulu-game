# ci/power — 🎩 wealth becomes power (roadmap 58)

## Plan (≤ 15 lines)
1. ONE standing, pure (`features/power/rules.js` › `standing(f)`): weight W = net worth/1000 (≤ 50) + lifetime spend/2000 (≤ 25) + homes×4 (≤ 16) + her shops×4 (≤ 12) + cars (≤ 6) + played days×0.4 (≤ 12) − a warrant 15 − a scandal (≤ 30, fades over 10 played days) − collections 10 − net below 0. Rungs: Nobody 0 · A Regular 10 · A Somebody 25 · A Macher 45 · A Big Macher 70 · A Gantzer Macher 100. `top` = the two parts that move it most (the credit score's way). Never a bar; 📱 one row.
2. Facts read from what exists: `ctx.bank.worth()` (net) · `ctx.realestate.owned()` · `ctx.playershops.mine()` · owned skins · law's warrants · bank facts (collections). Spend = her wallet's spends − bank deposits − casino / lottery stakes (own counter).
3. LANDING 1 — connections: rung 1 the bar's "the usual" · rung 2 Captain Ostrow (law/cops.js › notice: a 2nd petty strike → one more warning, 2 a real week, never a chase / warrant / court) · rung 3 the mayors take her calls (📱 Contacts › the Mayor's office, ONE favour a real week: a permit waved through, a camera ticket "lost" (≤ 150 owed, never a summons), a ribbon she cuts + the town's welcome line names her that day) · the hotel desk's "the usual" · rung 4 people greet her by name on the street + Sal's first look · rung 5 the maître d' holds a table. All `ctx.connect` rows (lines, never coins).
4. LANDING 2 — her name on things: 7 places (a bench on Ocean Pkwy 1,500 · the bowling league 4,000 · Carpool Lane Shul's kiddush room 8,000 · Young Israel's simcha hall 10,000 · the yeshiva's dormitory 18,000 · each hospital's wing 30,000). A pure sink; one sponsor a place; held 14–60 real days then outbid at 1.5×; the hospital wings are FOREVER. A bronze plaque on a brick plinth by each door; ✋ → the dedication card (a live drawn plaque, `accounts/rules.js` › `checkText`), the dinner, misspelt for a real day. 🚩 report.
5. Server-wide: `server/plaques.mjs` on `ci/power-server` ONLY; the client probes `/plaques/config`, local on 404. Friends: room notes.
6. LANDING 3 (the coordinator's go, after a look pass): envelopes with visible odds that can make the paper; the jet
   from JFK (documents stand); a driver. See below.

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

## The look pass (after landing 2, from the owner's eye)
- The dedication card: sideways (≤ 620 px tall, landscape) and on the TV it's TWO columns — the live plaque left (≤ 44–46 %),
  the words + ✓ right; the test checks "Put it on the plaque" is on the screen with no scrolling upright, sideways and TV.
- The plaque from the street: a MONUMENT sign now (1.9 m of bronze, 2.3 m for the dorm / the wings; the bench keeps a
  small plate), a light polished bronze (a little self-lit so shade doesn't swallow it), the name as big as it fits
  (≤ 66 px on the 512 canvas, else two big lines). Shots: `power-plaque-sidewalk`, `power-plaque-from-car`. Still 3 meshes a place.
- The dinner staged in a hall (tables, a dais, her walking up): NOT cheap — no banquet room exists on the interiors engine
  for these places, and building one is its own job. Left as the speech + the drawn journal page.

## LANDING 3 — corruption + the toys (on main with the switch OFF)
- 🧾 / 🏗️ / 🍩 THE ENVELOPES (`deals.js`): 📞 Captain Ostrow (rung 2+, a new contact) fixes a camera ticket for 40 % of it
  (≥ 40, ≤ 2,000 owed; 1 in 4 it comes out) · 📞 the Mayor's office (rung 3+) — the aide's variance: 300 to the re-election
  fund, her open permit granted tonight (1 in 3) · cityhall's own inspector "donation" now says "1 in 5 it comes out" on its
  row and goes on her list. Each kind once a real week, ≤ 3 out at once; tap 1 = he asks (the price + the odds in his
  words), tap 2 = hand it over; "Not now" is the phone's back. The fate is rolled at the hand-over and STORED (a reload never
  re-rolls). Found out 1–4 played days later: a row in 📱 Messages from *The Midwood Shmooze* (no pop-up), the favour undone
  (the ticket owes again — `ctx.cameras.unlose`; the permit pulled and open again — `ctx.cityhall.permits.revoke`; the
  inspector's finding on the ledger), the standing's scandal part (−30, fading over 10 played days), the street talks for 3
  played days (at any rung), and `ATTEMPTED BRIBERY (…)` on law's file — the court hears it. Nothing refunded. Safe after 5.
- ✈️ THE JET (`jet.js`, rung 4+): 📞 Your jet — Captain Bracha asks what she needs: buy (150,000, a lease; 350 a played
  day for the hangar; 2 unpaid days → it goes back, nothing refunded) or charter one way (6,000). From JFK only (the
  landside or Terminal 4½). Skips the crowd, NOT the documents: passport ready, law's file clean (Officer Gluckstern at the
  private gate: abroad/jfk.js › lawFile — the same check), a booked TKA ticket flies first; `ctx.region` as for a ticket.
  **THE ONE PLACE TO SWAP for ci/jfk2's boarding path: `3d/js/features/power/jet.js › board(dir)`** (landing 4 below: the
  card now goes into N-LULU's cabin; from the private gate she walks to the stairs first). features/airport untouched.
- 🚘 THE DRIVER (`jet.js`, rung 4+): 📞 Your driver — Shmuel, 900 a real week up front (renewed by hand). On foot in a town
  with a place pinged on the 📱 Map → "Take me to …" → the black Town Car's drawn card → she's at its door. Only in her town.
- Hooks: `cameras/index.js` › `unlose(id)` (+ `lose` marks `lostFrom`) · `cityhall/permits.js` › `revokePermit` +
  `ctx.cityhall.permits.revoke` (+ `wavePermit` returns `home`) · `cityhall/inspect.js` (the donation row's label asks
  `ctx.power.risk("inspector")`). No server change; PLACES / SPONSOR / the text rules unchanged (no relay redeploy needed).
- Loop proof: `powerrules.js` — 20,000 random envelopes + jet days, coins never rise; the odds on the rows are the real
  odds (sampled); an envelope never costs 0 and never pays.

## LANDING 4 — the jet is not only a card (live: the switch is on; the coordinator's go 2026-12-06)
- Small fixes first (from the shots): the variance row's 🏠 is a drawn icon; the TV dedication card re-shot (two columns);
  Midwood's simcha-hall plaque moved along the wall (`mw:simcha` along 5.8) clear of the gabbai — layout only: the place
  ids, prices, hold days and the text rules are UNCHANGED (the relay bundles PLACES; no redeploy should be needed).
- 🛩️ THE STAND (`jetstand.js`): a small cartoon jet on JFK's apron past the terminal's EAST end (airport frame f 112,
  r 272 — the west end is the TKA Hotel's wing; clear of gate 18's plane and the tower). Owned → N-LULU, a pink cheatline,
  the open hangar behind with "<HER NAME>'S HANGAR · N-LULU" over the door; chartered → a plain white N-SHMR. Red carpet +
  airstair on the side facing the landside, so she sees it through the fence from the terminal side. Built only near the
  airport (checked twice a second, never per frame) and dropped abroad / away: ONE merged mesh per material — 7 draws,
  ~2.5k triangles (owned: + the sign). Rung 4+ or owned.
- ✋ THE PRIVATE GATE in the runway fence (f 112, r 241): Officer Gluckstern's desk stays the documents check (the same
  `flyWhy` → passport, law's file, a booked TKA ticket first), then Captain Bracha's rows (rule 13: charter / buy / fly +
  "Not now"). Fly → she WALKS through the gate, across the apron, up the stairs (a foot script, ~7 s) → behind the travel
  card into N-LULU's cabin.
- 💺 THE CABIN (`jetcabin.js`, the interiors engine, room `powerJet`): four tall club seats in facing pairs + tables, a
  couch, the snack (rugelach in a bowl), oval windows with the clouds going past (one texture), "N-LULU" on the bulkhead,
  Captain Bracha at the door. ✋ in her seat = one menu (the snack · look out · sleep till we land · just sit); the flight
  (~40 s, shorter than TKA's) → the captain's line → `ctx.abroad.landed` from behind the card, as the TKA cabin does. Its
  own lens from the aisle (upright + sideways). Room draws: the baked shell + windows + sign + snack (≤ 12) + 2 people.
- **ci/jfk2's boarding entry** (`ctx.abroad.bridge` / `boardVia`, `abroad/bridge.js`) — wired in `jet.js › board(dir)` +
  `jetcabin.js › land` (the coordinator's word, after jfk2 landed): OUT from JFK she walks up N-LULU's red-carpet STAIRS
  from the apron stand (the brief's stand; the tube would show TKA's nose + passengers) → the cabin; HOME from Israel (no
  stand of hers at Ben Gurion) → `ctx.abroad.bridge({ way: "on", f: jetFlight("back"), next: cabin })` → down the tube →
  the cabin; EVERY landing → `ctx.abroad.bridge({ way: "off", next: ctx.abroad.landed })`, exactly as the TKA cabin does
  since jfk2. `jetFlight(dir)` gives the bridge a flight-shaped leg (no N-LULU / N-SHMR, gate, from, to, k "jet"); it isn't
  her TKA ticket, so `SHARED.tkaBridge` never puts her in a TKA flight's tube. What shows in the tube is abroad's (TKA's
  nose in the far window, a few passengers with bags): a `plane` / private option there would be jfk2's hook to add —
  not done here (features/abroad untouched).
- Friends: NOT done — each player's stand is her own (it isn't in `together/rooms.js`, and a friend's jet would need the
  owned flag in the room's presence: a relay-side field). Her friends see her N-LULU only if they own one themselves.
- Tests: `scripts/tests3d/powerjet.js` (the stand charter → owned, dropped away, the gate's documents check, the walk-on,
  the cabin, landing in Israel) + `power.js` (the card path still lands).

## Ready What's New note — ONE for the whole feature (not in notes.js; the coordinator decides small / big)
- `{ id: "power", date: "<flip day>", kind: "big" /* or "small" */, emoji: "🎩", title: "Be somebody in town", where: "📞 Contacts", text: "Own more, and Midwood notices: the mayor's favours, your name on a plaque, a jet at JFK. Envelopes can make the paper." }` (text ≤ 140 chars)

## Left / dropped
- From landing 3: a board seat / city contracts (the paving cut already lives in cityhall/story.js); Internal Affairs as
  the one who finds out (the paper does it, one rule); flying the jet to a destination other than Ben Gurion / JFK.
- The Little League: no ball field in either town — the bowling league stands in.
- "A few ask her for favours back" (a capped errand through features/earn): dropped — no existing earn hook fits without a new job.
- The dinner is a dialogue + the drawn journal page at the plaque, not a banquet room.
