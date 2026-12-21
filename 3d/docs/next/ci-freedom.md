# ci/freedom — the world says no, not the game (golden rule 14)

The owner, 2026-12-20: "less guards and just have the world naturally impose guards based on what's possible… people
should really have freedom to do a lot." This file is the AUDIT (every place the game refuses her by a rule she cannot
see) and the build log. Paths are under `3d/js/features/`.

**Whose:** `mine` = ci/freedom builds it · `careers` / `insides` / `secrets` = that session's folder (they apply rule 14
themselves; listed for them) · `owner` = a coin number, `server/`, the app, other players' protections — the owner's call.
**Size:** S (an afternoon) · M (a landing) · L (several landings / new staging).

## Build order (biggest difference for a player first)

1. **Take it off the counter** — shoplifting on the shop kit (makolet, Shmerel's van, then the pizza shop / bakery,
   Glatt Mahal, the arcade wall). *Landing 1.*
2. **Drive off in the test car** — Refael's test drive / the EV test drive / the valet's guest car become GRAND THEFT
   AUTO with a chase, a hot car, a banned lot. *Landing 2.*
3. **Run into a shop while they chase her** — the keeper hides her for a price or throws her out; the cop may follow in.
4. **Bribe without a rank** — power's ticket / variance envelopes and the mayor's office open to a Nobody at worse odds
   and higher risk; react's "pull rank" offered to anyone (a Nobody is laughed at).
5. **After hours** — a shut shop: knock (the owner upstairs, for a price) or the back door (an alarm, BREAK-IN).
6. **Cut the line / skip the order** — the DMV line, boarding groups, City Hall's "BACK IN 5" window, the journey's
   fixed stops.
7. **Make the caps speak** — every "(no more coins from X today)" becomes a person or a prop saying it.

## (a) Gates she cannot see — the list

| # | Where | What she meets today | What the world could do instead | Size | Whose |
|---|---|---|---|---|---|
| 1 | shops (counter.js, rooms.js, kit.js), market/room.js:776, arcade, exits/life.js stalls, clothes, jerusalem shuk | Every good on a table / counter / shelf can only be BOUGHT. | 🤏 Pocket it: a reach on the table, the keeper may see (how alert he is grows each time); seen → he shouts, a cop runs her down (SHOPLIFTING in court); unseen → hers, he notices later; the shop remembers (prices up until she pays it back, the table goes inside for the day). | M → L | mine — **landing 1** · **DONE (Pocket it: makolet + van 401c2a5; pizza / bakery rooms 433c4cf). LEFT: Glatt Mahal, the arcade snack side — the same `liftInRoom` (Mr. Pinter is the keeper).** |
| 2 | shops/dealer.js:343-369 (Refael's test drive) | Drive out of town → the test car swaps back by magic: "Yossi swapped them back at the light." | Keep driving: Refael reports it, GRAND THEFT AUTO on law's file, the car is hot (Velvel buys or repaints it), the lot bans her until she brings it back / pays. | L | mine — **landing 2** · **DONE 401c2a5 (+ the chop shop).** |
| 3 | dealers/config.js:329-338 (EV test drive, 60 s) | "Over-the-air update: your test drive has ended." — the car turns into hers. | The car calls it in past the limit; she can keep it at the same price as #2 (a chase, a charge, repossession). | M | mine · **KEPT: the EV's "over-the-air update" is the car itself saying no — a reason in the world.** |
| 4 | earn/valet.js:112 | "The valet captain took the keys back. Joyriding isn't valet." — the job just ends. | The captain phones it in; the car is stolen; the hall bans her; bring it back with a story. | M | mine · **DONE 401c2a5 (the captain calls it in, no keys that night).** |
| 5 | shops/counter.js:34, rooms.js:277, dealer.js:45, market/index.js:71, places/index.js:79, yeshiva, shul, sem, realestate/index.js:145 | While chased / a fugitive every door's ✋ silently vanishes. | Let her run in: the keeper hides her (a price), throws her out ("not in MY shop"), or the cop follows in (+ a charge). Holy places stay out of it (nothing holy is a prop): a shul's door says one plain line. | M | mine · **DONE 401c2a5 for the one-joke storefronts (refuge.js). LEFT: the pizza / bakery / market doors — their keeper hides her for a price or throws her out (the same refuge rule); a shul stays out of it (one plain line).** |
| 6 | meta/progress.js:19 (QUEST_UNLOCK 200 000), screens.js:481, index.js:89 | "🔒 Unlocks at 200,000 lifetime score", a 🔒 % chip, greyed quest cards. | Open from day one; the week's list is a thing someone hands her (Ima's fridge note). Rewards unchanged (golden rule 5). | S | mine · **DONE (QUEST_UNLOCK 0, ff5695e; the earnshared timing fixed 11dd11d).** |
| 7 | power/deals.js:54-71 | The ticket / variance envelopes don't exist below rung 2 / 3; then greyed "Not again this week". | Anyone may try: a Nobody's envelope is pricier and lands less (react's sum), a second one in a week raises the chance it comes out (I.A.). | M | mine (envelope price stays as is: owner) · **DONE 401c2a5 (odds, not locks).** |
| 8 | power/index.js:176, 201-222 | Mayor's office: no contact below rung 3 ("never heard of you. Yet."); one favour a week, greyed "next week". | Call at any rung: the secretary brushes off a Nobody unless she lies / donates; a second favour = a bigger "donation" + scandal risk. | M | mine · **DONE 401c2a5 (the aide takes a Nobody's envelope; the mayor's own favours stay for his friends).** |
| 9 | react/stances.js:56 | "🎩 Pull rank" not offered below rung 3. | Always offered; a Nobody pulling rank is laughed at (wild +1). | S | mine · **DONE 401c2a5 (a Nobody is laughed off).** |
| 10 | storefronts/index.js:121, shops/rooms.js:296, counter.js:270, market/index.js:89, phonestore/front.js:53, pets/store/front.js:67 | After hours: "Closed. The sign says so." — no way in. | Knock (the owner upstairs opens for a price / yells), or the back door (an alarm, BREAK-IN, a Kvetch line). Shabbos / Yom Tov stay shut. | M–L | mine · **DONE: the knock e38d9a1 + the back door 24aff7f (ci/robbery owns what is taken: ctx.storefronts.breakIn). LEFT: the phone store / pet store / market doors on the same two (their keepers).** |
| 11 | dmv/office.js:180 | "Everybody takes a number." | Cut the line: the regulars shout, the clerk sends her back — or a coin under the glass. | S | mine · **DONE e38d9a1 (cut the line).** |
| 12 | abroad/jfk.js:276, bengurion.js:289 | "We're boarding group {now}." | Board early: sent back in front of everyone, or a smile / an envelope works. | S | mine · **DONE 11dd11d (board early, once a leg; no → the last group).** |
| 13 | cityhall/state.js:24-29, lobby.js:139-195 | A window "BACK IN 5 MINUTES" for a whole hour, nobody there. | The next window: "Esther's on break; I can do it, for a little something", or she walks behind the counter (trespass). | S | mine · **DONE e38d9a1 (the coffee fund).** |
| 14 | journey/map.js:316-330 | "🔒 finish earlier stops first" — the node shakes. | Drive to any leg; Ima: "you skipped Bubbe?!"; the full-route star stays for doing it in order. | S–M | mine · **LEFT (owner's call: the Story Trip is hidden, roadmap 21 d).** |
| 15 | law/jail.js:365, 387 | After one try: "🔒 Watched — no more escapes!" | Try again at worse odds + another charge, or the guard's envelope. | S | mine · **DONE 11dd11d (3 tries, each harder).** |
| 16 | heist/job.js:40-42, data.js:31 | "The vault's timer says: come back in N min." / "One heist a run." | Rob again: the vault is half empty (the cap stays on the pay), the bank's on alert, faster cops, the teller knows her. | M | mine (pay: owner) · **LEFT: rob again — Mr. Feingold the bank manager has the vault half-empty and the alarm on a hair trigger; faster cops; the teller knows her face (ci/robbery's ground now).** |
| 17 | bank/data.js:154 | Onyx card: "Sixty played days with us, minimum." (an account age) | The banker reads her file (deposits, deeds), a family cosigner, or a doctored file (fraud). | S | mine · **DONE f42c552 (part 2): the banker reads her file (a deed + a thick balance), Bubbe cosigns, Shmerel's doctored file → the audit (BANK FRAUD, the Onyx frozen at its balance) — `bank/file.js`.** |
| 18 | bank/data.js:192-194 | "Your score is X; a loan needs Y." | A family cosigner, the loan shark next door, a doctored file. | M | mine (rates: owner) · **DONE f42c552 (part 2): Bubbe as cosigner → the bank's own worst tier; late → she pays from HER account, texts "we'll talk at Shabbos", and is off the paper. The loan shark (a new rate) → OWNER (a rate is his call).** |
| 19 | hotel/index.js:256, data.js:123 | "After dark: hotel guests only. The sign is the bouncer." | Lou at the stairs: a room, a tip, or sneak in and be walked out in front of guests. | S | mine · **DONE deab2e0 (part 2): Lou asks first, a tip (some nights), the sneak (caught → walked down, he knows her face today) — `hotel/gates.js`.** |
| 20 | hotel/tubes.js:319-323 | Pool "for guests. The elevator knows." · a room door "Locked. Doris has the keys." | An attendant checks keys: bluff, borrow a key, be escorted out; pick the lock → hotel security. | S | mine · **DONE deab2e0 (part 2): Bernie at the pool lift (never mind · bluff · tip; caught → walked to the lobby, the lift shut to her today); a guest's door → try the lock (security: TRESPASSING, or a stranger's room = a hide-out).** |
| 21 | airport/terminal.js:415, terminal-data.js:218 | Gate 18: "there's no flight for you yet." | A seat at the desk, or a stowaway try that gets caught (security, a charge). | S | mine · **DONE 1272193 (part 2): the boarding line beside the desk (`abroad/stowaway.js`; features/airport untouched): a seat → the TKA island; the sneak → Rex + Officer Segal, STOWAWAY ATTEMPT, walked to the front.** |
| 22 | dmv/office.js:236 | Points class: "Come back in N days." | A "certificate" from the guy outside (forgery; court finds out) or the express class at double. | S | mine (price: owner) · **DONE 1272193 (part 2): Mendy in the waiting row sells a "certificate" (a hearing may spot it: the points back + FORGERY). The express class at double (a new price) → OWNER.** |
| 23 | playershops/room.js:335, data.js:110 (minDays 3) | "Shops only sell to players who've been around a few days." — an ACCOUNT AGE | Rule 14 says this exact thing: answer multi-accounts in the world (a stranger's price / ID at the till). It guards other players' shops + the relay's caps. | M | **owner** (other players + `server/`) · **DONE (stranger's surcharge: relay by the coordinator, client 687a458; live with the relay deploy 2026-12-20).** |
| 24 | playershops/hearing.js:23 | Appeal: "try again in N days." | Expedite for a fee, or the clerk's envelope. | S | mine · **DONE (part 2, landing D): the clerk's line + 📨 expedite (a fee) / ✉️ an envelope (reported odds grow: BRIBING A COURT OFFICIAL) — `playershops/hearing.js › hurry`.** |
| 25 | playershops/index.js:150 | "N shops is the most anyone can run." | A manager's wage / a front name who can rob her. | S–M | **owner** (relay caps) · **OWNER (relay caps).** |
| 26 | playershops/depot.js:96, 128 | "Wholesale is for shop owners. Get a shop first." | A forged resale certificate; Feldman may spot it and ban / report her. | S | mine · **DONE (part 2, landing D): Shmerel's certificate (a fee; spotted → banned a week; not → his stock list) — `depot.js`, `RESALE`.** |
| 27 | realestate/index.js:59-455, data.js:190 | In a party: listings vanish, the bank won't talk ("a solo thing for now"). | If technical, say the real reason; else allow. | M | **owner** (party design) · **DONE (the real reason said mid party-game; off during a race-type game — the coordinator).** |
| 28 | places/courts.js:64, lobby.js:92 | "🔒 Locked for today." | The bailiff says it; a cookie gets her into the gallery to listen (no progress), or an ear to the door. | S | mine · **DONE (part 2, landing D): the bailiff — 🍪 the gallery, 👂 an ear to the door (no progress) — `places/lobby.js › lockedDoors`.** |
| 29 | foot/index.js:2053, 2311 | Any door with no interior: "🔒 CLOSED — back soon". | A reason in the world per door (a sign with hours, "private", a knock with an answer). | S each | mine · **DONE (part 2, landing D): 🔔 KNOCK + a reason per door (a stable pick: a sign, a private house, a voice inside) — `foot/index.js › DOOR_NO`.** |
| 30 | phone/apps.js:108-135 | Jobs: a dark 🔒 pill "Jobs open after your first drive." | The dispatcher says it; on foot, foot jobs. | S | mine · **DONE (part 2, landing D): Dvorah at dispatch says it (the pill's words). On foot → the foot jobs: LEFT (a hustle change).** |
| 31 | underworld/fixer.js:28 · openworld/index.js:552 · parking/index.js:122 | "Dirty jobs are a 🛣️ Cruise thing." · "Free drive only" · "In HER car, please". | A reason someone says; the attendant clocks a stolen car and calls it in. | S | mine · **DONE (part 2, landing D): the Fixer's own words; free-drive → Ima's timing / Bubbe's candles; the attendant clocks a car that isn't hers (a warrant, once a car).** |
| 32 | onegame/index.js:230-295 | "🔒 Unlock the Parking Challenge first (1,000 coins)" as a red toast. | Send her to the attendant ("1,000 at my booth" — he already says it). | S | mine · **DONE (part 2, landing D): no toast — the attendant's line over her head.** |
| 33 | pets/rules.js:115 · pets/rules.js:73 | "Your house is full (4 pets)" · rename once a day. | Ima / the clerk says it; a bigger house raises it; the rename limit guards typed names (keep). | S | mine / keep the rename · **DONE (part 2, landing D): Ima says it on the adopt button. A bigger house raising the cap → OWNER (a cap). The rename limit stays.** |
| 34 | perks/jfk.js:38 · soldiers/index.js:221 · shul candy · lanes knish · arcade "one each" · hotel day room / concierge / valet · ilhotel tip · dmv photo | Once-a-day limits a person says, with no way round. | A second one costs more / a tip / a sneak with a catch. The reward stays capped (golden rule 5). | S each | mine (numbers: owner) · **PART DONE (part 2, landing D): 🎫 a second lay-low the same day (the agent's warning, no second rest, a cop at arrivals may know her face — `LAYLOW2`). KEPT: the shul candy (holy place), the arcade "one each" (the item's nature). OWNER: a second knish / day room / concierge / valet / Israel tip / DMV photo at a price (each a new number).** |
| 35 | careers (mayor election: 3 weeks of account) | "restricting becoming mayor to 3 weeks of a player's account" (the owner's own example) | Vote where you live; corruption in the vote. | M | **careers** (ci/careers-mayor) · **careers (ci/careers-mayor).** |
| 36 | homes · secrets | not audited here (their sessions are on it) | — | — | **insides** / **secrets** · **insides / secrets.** |

## (b) Caps that speak as the game — make them speak (numbers untouched)

DONE: shifts, the valet captain, the cart / double-park / air lines; part 2: Hillel's claim, the sergeant's reward fund, the crew boss's share, the player-shop cashier + till sign, Refael's kerb. NOT OURS: the airport taxi + snacks (features/airport is the owner's other account's). LEFT (small): the tour / ice-cream silences.

| Where | Today | Instead |
|---|---|---|
| earn/shifts.js:43, 111 | Sign "NO SHIFTS LEFT TODAY" + toast "Come back tomorrow." | The manager at the door: "We're covered today, hon." |
| earn/valet.js:54 | "🔑 VALET — THAT'S ALL FOR TONIGHT" | The valet captain says it. |
| crime/cart.js:183 · doublepark.js:114 · air.js:65 | "(No more coins from carts today.)" etc. | The owner chains the carts · the drivers go round · a passer-by: "I bought air this morning." |
| airport/stage3-taxi.js:39 · terminal.js:468 | A toast · "(No more snacks in the terminal today.)" | The dispatcher at the kerb · Shmuley's line alone. |
| cameos/crash.js:469 | "claim denied (one a day)" | Hillel: "two in a day and the fraud desk calls ME." |
| heist/party.js:273 · crew.js:514 | "no more reward money today (the party's limit)" · "You already had a share today" | The sergeant: "the reward fund's dry." · the crew boss shorts her. |
| playershops/room.js:233-337 | "That's all I can spend at her shops today." (Lulu to herself) · "8 from one shop a day. That's the town's rule." | The clerk / the owner's sign says it. (relay caps: owner) |
| purpose/tourjob.js:29 · parking/refael.js:40 · rides/icecream.js:44 | The tourists / the trade-in / the truck just stop showing. | Someone says why (a guide already has them, Refael: "no more trade-ins today"). |

## (c) Fine as they are

Shabbos / Yom Tov closings; the 18+ switch (the casino's "closed for renovations"); other players' protections (name-change
wait, friends block / report, "someone's already robbing this one", one thumbs-up a day, party 8 max); technical waits
("the cab's stuck in traffic" while a town loads, online play resting); prerequisites someone already says (passport
control's fine, no boarding pass no airside + the duck-the-ropes gag, the suspended licence as a risk, the City Hall
expediter, Malka / Pinchas envelopes, the impound break-in, the bartender cutting her off); the item's own nature (full
hearts, full tank, not enough coins dims a button).

## Landings

- **1 — 🤏 Take it off the table** (shops kit, makolet + Shmerel's van): `shops/lift.js`; ARCHITECTURE › Pocket it; test `shoplift`. Next on the same engine: the pizza shop / bakery rooms, Glatt Mahal, the arcade wall.
- **2 — 🔑 Keep driving** (Refael's test car): `shops/dealer.js` overdue → stolen; ARCHITECTURE › Keep driving; test `shops`. + the valet's guest car (earn/valet.js: the captain calls it in, no keys that night; test `earnvalet`). The EV's "over-the-air update" stays: the car itself says no.
- **3 — ✉️ Anyone can slip an envelope** (power + react): the captain / the mayor's aide take a Nobody's envelope at worse odds; the same week / a crowd of envelopes = worse odds, not a lock; "pull rank" / "lean on them" offered to anyone. Tests `power`, `powerrules`, `react`, `reactrules`.
- **Owner's call (put to the coordinator):** the weekly quests' 200,000-score unlock (opening them early changes a new player's coin income — golden rule 5).
- **Caps that speak** (numbers untouched): the shift manager at the sign ("We're covered today", earn/shifts.js), the cart / double-park / air lines (crime/data.js), the valet captain at his podium. Tests `earnshifts`, `earnvalet`.
- **4 — 🚪 Duck into a shop** (storefronts: the owner at the door hides her for a price or throws her out; the cop may wait outside). Test `storefrontrefuge`. Next on the same idea: the pizza shop / bakery / market doors (rooms.js, market) — their keepers.
- **🔧 The chop shop** (Corruption may pay): Velvel buys the hot test car — each one pays less (≈ 225 for a lifetime), each one is likelier to reach the law. Test `shops`.
- **🛎️ A new face pays a stranger's surcharge** instead of being turned away (player shops): the coordinator applied the relay half (`server/shops.mjs` strangerFee, main 67378d729, deployed with the next relay deploy); the client half asks her with the total. Test `playershops` (both relay answers).
- **5 — 🍕 Pocket it inside a room** (the pizza shop + the bakery; `liftInRoom` for any shop room — told to ci/kumquat): seen → pay / put it back / run for it (the cop's outside). Test `shoplift`.
- **6 — ☕ The BACK IN 5 window** (City Hall): the next clerk covers it "for the coffee fund" (5, a crooked mark with the hall). Test `cityhall`.
- **7 — 🔔 Knock after hours** (storefronts; Shabbos / Yom Tov stay shut): the owner upstairs comes down for a fee, or yells. Test `storefrontrefuge`. The break-in through the back (alarm, BREAK-IN) is still to come.
- **8 — 🙋 Cut the DMV line**: the regulars shout (a mark), Mrs. Glick lets her through or sends her 3 numbers back. Test `dmv`.
- **9 — 🔓 Try the lock again** (law jail): up to 3 tries a lockup (solo), each failed pick harder + ATTEMPTED ESCAPE; the guard's lines (`data.js › ESCAPE`). With friends the jailbreak keeps its one go. Test `law`.
- **10 — 🛫 Board early** (JFK gate 18 + Ben Gurion C4): "I have a tight connection…" — the agent decides once a leg (`SKED.earlyOk`), no → the LAST group. Test `abroad` (trip).
- **11 — 🚪 In through the back** (storefronts/backdoor.js; ci/robbery owns what's taken via `ctx.storefronts.breakIn.onEnter`): the alarm, the dark shop, BURGLARY, the cop on the step. Test `storefrontrefuge` §6.

**Handed over 2026-12-21** — pictures: `3d/docs/qa/freedom-back-door-844x390.png`, `…-390x844.png`. A fresh session takes the LEFT rows.
