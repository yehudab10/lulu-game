# ci/highlife — THE HIGH LIFE (roadmap 77 C)

> The owner, 2026-12-21: "it should all connect — money — bigger deals — maybe a private jet… — luxury hotels — wealth —
> corruption — drugs — etc". What big money is FOR, and what it COSTS. Built from what exists, not a new island.

## What already exists (read before building)
- `features/power/jet.js` + `jetstand.js` + `jetcabin.js`: the jet is ALREADY buyable (150,000 lease, 350 a played day
  hangar, two unpaid days → taken back) and charterable (6,000 one way), it stands on JFK's apron, Gluckstern checks
  documents, N-LULU's cabin flies her to Ben Gurion / JFK. What's missing: anyone ABOARD, anything to DO up there, running
  costs past the hangar, and falling behind acted out by people.
- Suites: TKA (`hotel`, suite 600 a night), King Dovid / Sababa Sands (`ilhotel`, suite 1,000–1,200) — one stays engine.
- Corruption with odds already: `power/deals.js` (envelopes, fate rolled + stored, the Shmooze, a warrant). Finance's
  crooked plays (`finance/crook.js`, INSIDER TRADING / SECURITIES FRAUD charges). Law: `addWarrant`, `addCharge`.

## What a player can do (by landing)

### Landing 1 — ✈️ ABOARD (the jet she uses)
- On most jet flights (her own or a charter; seeded per flight, never on Shabbos / Yom Tov) someone ASKED FOR A LIFT and sits
  across the aisle — a person in the far club seat, facing her. ✋ his/her seat = what they have for her (rule 13: a short
  menu + "Not now"):
  - 💼 **Mrs. Rosenzweig, Kugel Capital Partners** (a fund manager): **a stake in the fund** — she picks how much; the
    quarter settles 7 played days later as a 📱 letter (up or down, drawn when she hands it over, stored). Honest:
    a small positive rate on capital, real downside (a bad quarter, rarely the fund folds). The fund has ROOM: money past
    it earns less (depth, not a cap). **The side pocket** (crooked): "he hears things first" — a better mean, and the
    Fairness Commission reads the fund's tape: risk grows with every use, caught = INSIDER TRADING warrant + the gains
    clawed back + a fine.
  - 🏛️ **Councilman Feffer** (Midwood's council, a parody): **a quiet word** — an envelope now for a city contract that pays
    a few played days later. Risk grows with her recent quiet words (fades with time); found out = the contract voided,
    a fine, BRIBING A PUBLIC SERVANT on law's file, the Shmooze has it.
  - 🧳 **Benny from the family** (careers' family): **carry a case** ("It's cheese. Very good cheese. Don't open it.") —
    pays on landing; the private terminal's customs may search it — the chance grows with every case she carries,
    fades over played days; caught = SMUGGLING warrant + the pay gone + a fine.
- **Running costs** on her own jet, on top of power's hangar: ⛽ fuel a leg + 👨‍✈️ the crew's wage a played week → THE BILLS.
- **The accountant** (📞 "Mr. Zeitlin, your accountant"): what she keeps + what it costs a week, pay what's owed, the
  week's statement as a 📱 letter. Falling behind, acted out by people: a week behind → his letter; **two → the crew walks**
  (Captain Bracha at the gate: "The crew walked. Pay them and they're back." — her own jet can't fly, a charter can);
  three → the leasing company takes N-LULU (power's own lapse) and its man says so at the gate.

### Landing 2 — 🏨 LIVING LARGE (the suite as a home)
- Keep the TKA's top-floor suite (or the King Dovid's) on a STANDING booking — billed nightly to THE BILLS; the next run
  starts there; a valet + the doorman know her name. Behind → the suite's manager at the door (a person), the booking
  dropped, her things in the lobby. A penthouse through `ctx.realestate` only when `ctx.manhattan` is on (ci/tunnel).

### Landing 3 — 🍽️ BIGGER ROOMS
- **The investors' dinner** (the TKA's mezzanine, evenings): three seated people pitch (a cousin with an idea, a CEO from
  `ctx.corp`, a fund) — buy into a company through `ctx.corp` / `ctx.stocks`; a merger the mayor can help (an envelope)
  or block. **The private table** at Resorts Whirled (high stakes, casino's exception, real edge). **The after-party** in
  the suite: `ctx.buzz`'s invented items only, and the morning after (hangover, a bill for the damage, the Shmooze).

## Where the numbers live
`features/highlife/data.js` — every price, rate, risk, line. Pure maths in `features/highlife/rules.js` (Node-testable).

## Hooks used (all read through `ctx.*`, guarded)
`ctx.power.jet` (owned / fly / the cabin room via `power:jet` cabin phase), `ctx.abroad`, `ctx.law.addWarrant` /
`addCharge`, `ctx.phone.inbox.post`, `ctx.community.addContact`, `ctx.seasons` (holy), `ctx.region`, later `ctx.hotel`,
`ctx.ilhotel`, `ctx.corp`, `ctx.stocks`, `ctx.casino`, `ctx.buzz`, `ctx.cityhall`.
Small ADDITIVE edits in `power/` (told to the coordinator): `jetcabin.js` loads `npcMan` too; `jet.js › flyWhy` asks
`ctx.highlife.jetWhy(dir)` (the crew walked); `jet.js` exports `repossess()` for the bills' third week.

## Rules kept
Coins only; every money path proven by `scripts/tests3d/highliferules.js` (honest a little ahead, greedy behind on average,
nothing riskless — the fund is a RATE on capital over played time, never per press); no caps — depth, risk that grows,
people's patience; Dina's mode none; shut on Shabbos / Yom Tov; no pop-ups (letters + lines); nothing on the title; no
romance, nothing sexual; no child anywhere near a crooked deal; parody names only.
Multiplayer: the cabin is her own room (power's `sharedLife: false`); the deals are her own results (rule 11's exception).

## Status
- 2026-12-21: plan written. Landing 1 on main (aboard + the bills + the jet open to anyone: charter, or buy through the broker at 1.3×). Landing 2 (the suite as a standing booking through Zeitlin, the comp at the desk, Mr. Plotkin at the door when it's dropped) landing the same day. Next: landing 3, and the leasing company's man at the stand (the repo is a letter so far).

## Landings 3–5 (2026-12-21, the second session) — ONE EVENING
**On main:** dinner → table → party → morning → the bill, all connected.
- `evening.js` — invitations (finance:bonus → a bonus week; finance:party → the floor's dinner, car + cheque on the firm; 40,000 held;
  power rung 3; at most every 3 played days; lapses after 2), 📞 Zeitlin's 🚗 town car (enters the Grill from driving or on foot —
  Manhattan on or off), Mr. Faivel (ci/wallst `gate("grill")`: invited → seated; else a 300 slip, 25 % kept), the round table's three
  pitches (cousin / CEO placement / merger ± envelope — `rules.js › cousinFate · placeFate · mergerFate`), THE CHEQUE
  (`chequeFate`: pay → rep+1 · reach → p by rep + rung · Zeitlin's account +5 % debt · expense → the auditor ×2 later).
- `table.js` — 🎩 the private table in the casino room (on `casino:enter`: Mr. Gelbfish + the ✋), hands through `casino/purse.js ›
  wager / collect` (its ledger), Lenny's 10,000 price at the rope, the quiet word between hands (`tipFate`, heat `tip`).
- `party.js` — 🥂 `hotel:room` with `suite` on a party night → guests, the bill on `S.tab` (Zeitlin's next statement), Shvitz offered
  (ctx.buzz.take), the napkin (`napkinFate`; odds unreadable when buzzed); the morning (stay slept, or the next played day).
- `apron.js` — 📋 Shlep Leasing's man (bill's 3rd week → `send()`; `power/jetstand.js › gate()` asks `ctx.highlife.apron()` first —
  a one-line additive edit; the tug + N-LULU roll off, then `repossess`).
- `street.js` — Tick & Tock's window + a town car (wallst `addStand`), street talk (wallst GREET.any), the shine man's rumour.
- `index.js › fine()` now puts what she can't cover on `S.owing` (debt, acted on by the bills) — `owe()`, `tab()`.
- ci/wallst's files (mine, additive): `wallst/grill.js` (both rooms), `street.js` (two side doors), `outside.js` (two door keys),
  `index.js` (import). Pictures `3d/docs/qa/highlife-grill-*`, `highlife-goat-*`. Test `highlifeevening` (+ `highliferules` sims).
**Street (landing 5, Manhattan ON since ci/tunnel part 2):** the two side doors sit 4.5 m in from each lot's left end; ONE kerb
stand (`HLKerb`: Tick & Tock's window + the town car in the parking lane beside it — the kerbs are few, the carts take the rest; no
collider on the car yet). Test `highlifestreet` (doors, stands ≤ 10 meshes, street talk, the shine man's TRUE rumour logged in
ctx.stocks); pictures `3d/docs/qa/highlife-street-*`.

## Landing 6 (2026-12-21, the third session) — 🏙️ THE PENTHOUSE + the loose ends
**On main:** `highlife/penthouse.js` (the board, the lease / the sale, the bills' ladder, the envelope, the board meeting about a
money crime, the room hook: Mrs. Shapiro + the house phone + the after-party) · `wallst/penthouse.js` (the room: two walls of glass
with the skyline drawn by the hour, the terrace + telescope, the sofa, the table for eight, the piano, the fire) · `wallst/street.js`
(the residences' portal + canopy sign on the fund tower's lot, `doors[].home` + `.man`) · `wallst/outside.js` (a home's door is open
at any hour / Shabbos and asks `gate("<room>Door")` first; doormen made + animated with the vendors; `enterDoor` in the debug) ·
`party.js › guests(rt, at)` (the party in any room) · numbers `data.js › PENT`, maths `rules.js › boardP · boardWhy · giftP ·
nightCost · saleBack`. A player: Manhattan → Gelt Street → Chutzpah Tower's black door with the gold canopy → ✋ Ruben → "Ask about
the penthouse" → Mrs. Pinkas-Ganz → lease (2,000 a night) or buy (900,000) [or the envelope first] → yes: the elevator, the room;
no: she says why (the police column, "around" is not a bank, the unpaid statement, the price, "again?").
**Loose ends done:** the kerb town car's colliders (`addStand` may return `{ obj, cols }`; `street.js › kerbCols`); a FOUNDER
(careers:role promoted to the fund's Partner/Founder or the top of broker / trader / analyst — `finance:founder` is still never
emitted, also heard) → `evening.js › standing()`: a table every night; Lulu seated at the round table for the dinner
(`sitDown`) with the cheque's leather folder (`folder`). Test `highlifepenthouse` (+ pictures `3d/docs/qa/highlife-penthouse-*`).

## HAND-OVER (2026-12-21, the second session — context full) → the next ci/highlife session
Everything above is on main. Tests to keep green together: `highliferules`, `highlife`, `highlifesuite`, `highlifeevening`,
`highlifestreet`, + `power`, `powerjet`, `wallst`, `wallststreet`, `manhattangelt`, `casinobj`, `core`.
**Open, in order:** (items 1–4 DONE in landing 6 above)
1. ~~**The Manhattan penthouse**~~ (owner's list; `ctx.manhattan.on` is true now): a standing lease like the suite (`suite.js` pattern —
   a nightly line on `S.tab` / `keeps().extra`, dropped by the bills' crew-walks week, a person at the door when dropped), a box-built
   room in `wallst/` (glass walls + the skyline, a terrace, a sofa — the `grill.js` kit), a marked door on the fund tower's lot
   (ci/wallst's seam: "a marked penthouse door / helipad lot, nothing built"); the after-party may happen THERE too (`party.js › due`
   + its own room hook instead of `hotel:room`). Realestate's registry only if it should count as a home (ask the coordinator).
2. A collider for the kerb's town car (`OUT.S.cols` is street.js's — wallst `addStand` returns only an Object3D; ask ci/wallst for
   an optional `{ obj, cols }` return), else her car drives through it.
3. `finance:founder` (never emitted — careers promotes inside its engine) could open a standing invitation.
4. Polish: Lulu seated at the round table during the dinner; the cheque's leather folder as a prop on the table.

## Hand-over (2026-12-21, after landing 2)
**On main:** landing 1 (aboard + the bills + the jet open to anyone) and landing 2 (the suite as a home).
- Code: `3d/js/features/highlife/` — `data.js` (every number + line), `rules.js` (pure maths), `index.js` (state, the bills,
  Zeitlin's 📞 card, a 2-second timer for the played day — NOT a per-frame hud hook: one made core's crash check flip),
  `aboard.js` (the guest + three deals), `suite.js` (the standing booking + Mr. Plotkin).
- Edits in other folders (all additive, mine — no live power session): `power/jetcabin.js` (`npcMan`, `JCB.rows`, `camZ`),
  `power/jet.js` (`flyWhy` asks `ctx.highlife.jetWhy`, `repossess()`, `buyPrice()` + no rung gate on charter / buy),
  `power/jetstand.js` (the stand for anyone), `power/data.js` (`JET.broker` 1.3), `hotel/index.js` (`uncomp(from)`).
- Tests: `highliferules` (sims), `highlife` (played: aboard, the bills, crooked deals, Shabbos, the broker's price),
  `highlifesuite` (played: the booking, the drop, Plotkin in the lobby). Keep `power`, `powerjet`, `powerrules`, `hotel*`,
  `core` green with them.
- Pictures: `3d/docs/qa/highlife-aboard-*.png`, `highlife-plotkin-*.png`.
**Left (landing 3 and polish):**
1. The leasing company's man at the jet stand (the repo is only a letter today) — a person by Gluckstern's gate the next visit,
   like Plotkin (`power:jet` `lapsed` with `by: "highlife"`).
2. The investors' dinner (the TKA's mezzanine, evenings): pitches from `ctx.corp` / `ctx.stocks`; a merger the mayor helps
   (an envelope through power's deals pattern) or blocks.
3. The private table at Resorts Whirled (casino's wager exception; a real edge; `ctx.casino`).
4. The after-party in the suite (`ctx.buzz`'s invented items only) + the morning after (a hangover, a damage bill on THE
   BILLS, the Shmooze). Nothing sexual, no child present.
5. A suite abroad (King Dovid via `ilhotel`) on the same booking; a Manhattan penthouse only if `ctx.manhattan` is on.
6. ci/finance part 2 will emit `finance:bonus` — a natural moment for Zeitlin to say "now you can afford the jet".
7. Fines: what she has is taken now, the rest goes on Zeitlin's statement as a debt (the same falling-behind ladder).
8. **For the nightly's owner:** `scripts/tests3d/core.js` › "a head-on crash costs a heart" (+ "the crash rumbles the
   controller") failed 2/2 with highlife registering a per-frame `hook("hud", …)` that returned at once (the feature OFF in
   that test), and passed 3/3 without it; a 2-second `setInterval` instead passes. The check looks timing-sensitive.

## More than one penthouse (2026-12-21, the fourth session) — THE RESIDENCES + VISITING
> The owner: "What if we need more than one penthouse? If one player owns the only one then what about other players? Can
> they go visit? I'm thinking have more penthouse options maybe in/on nearby buildings or something so multiple players can get one."

**Plan (as built):**
1. **A residence = a row** (`highlife/residences.js › RES`, rows inherit PENT): building + lot, door (`<room>Door`), the man at
   the door, the decider + what he minds (`board` weights: warrant / heat / owing / tries / rich), floors + letters → her
   unit, lease a night, price, upkeep, envelope (`gift`: price, odds, fine, its own charge), `evict` (0 = never meets).
   | | where | who decides · minds | lease · buy · upkeep |
   |---|---|---|---|
   | 🪟 the one-bedroom | Nickel & Dime's left side door | Mr. Feivish (super) · only the rent | 120 · 85,000 · 40 |
   | 🧱 the Ticker Lofts | the Exchange's right end (a brick vestibule) | Mr. Gornisht (landlord) · only the rent | 650 · 340,000 · 160 |
   | 🏙️ Chutzpah Tower · 70 | the fund tower (as this morning) | Mrs. Pinkas-Ganz (co-op board) · dirty money | 2,000 · 900,000 · 450 |
   | 👑 the Crown | the bank tower's right end (green canopy) | Ms. Glanz (sales office) · the papers (heat) | 4,500 · 2,200,000 · 1,100 |
2. **One engine** (`penthouse.js`, every function takes the residence id, default "penthouse" so old callers + the
   `highlifepenthouse` test keep working); state `S.res[id]`; the morning's `S.pent` migrates into `S.res.penthouse` on first
   read, unchanged. She may hold several: each its own line on THE BILLS, upkeep +10 % per other home (houses + residences).
   Sell-back < paid for every row (sell 0.85–0.88), proven by a 200-round sim per row (`highlifeplaces`).
3. **A line of apartments**: `unit(id, S.pid)` — floor + letter from her saved player id: stable, two players differ; no line
   says "the only one".
4. **Rooms: one kit** (`wallst/penthouse.js › LOOKS` + `buildResidence`): W/D/H, terrace or none, right-wall glass, view
   (sky by height `scale` / the air shaft / the loft's factory grid), sofa L / loveseat, seats, piano grand/white/upright/keys,
   fire, bar / island, telescope, bed + radiator + kitchenette, the duplex's stair. Baked per group (10–25 meshes a room),
   one room live at a time. ✋ the view, the telescope, the sofa (sit/stand), the piano (a phrase).
5. **Visiting (client-only, the realestate/together road):** `visit.js` publishes `d.x.hr` (≤ 4 × "l:Loft 7C:1"); at a door the
   man says who is home (slice 3) and offers 🔔 Ring (broadcast `hrr`) → the host's house phone: "Send … up" / "Not tonight"
   (`hro` / `hrn`) → the guest goes up as `PX.guest`; 👯 "Come up to my place" (`ctx.group.invitable`) leaves her name (a 📱
   letter + a pass at the door); friends within 7 m when the owner goes up ride along (`hro` "now"). The room instance =
   the owner's party id via `ctx.together.addShared` (new, additive); rooms say `privateHome` → never the public room. No
   relay change needed (fedprison's hand-over reached the same conclusion for its yard: the place room is client-derived).
   Not in the EVERYONE room: strangers can't visit (friends only, like houses).

**Tests:** `highlifeplaces` (one page: the table, sims, the migration, two homes, the super vs the board on a warrant, the
Crown's door, the street's four doors + men, the four rooms, sofa + piano by ✋), `highlifevisit` (two pages: ring → refuse →
ring → send up → both in one loft, the guest's limits, leaving, the invitation's pass). Keep `highlifepenthouse` green.
**Next ideas:** the owner's own dressing (decor slots like realestate's `d.x.rd`) shown to visitors; a visit with the host
away (a key left with the man); a helipad on the Crown to JFK.
