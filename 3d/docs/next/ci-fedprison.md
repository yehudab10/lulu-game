# ci/fedprison — 🏛️ the federal prison (roadmap 78)

The owner, 2026-12-21: "Let's add a federal prison… more high-end prison for federal crimes… a little more intense than
regular prison with higher security and maybe more time spent there, maybe a nicer overall cell… build connections in
prison with other players or NPCs. Maybe plot some schemes there also."

## The shape (`features/fedprison/`, `data.js › SWITCH`, `?fedprison=0` off)
- **Which crimes are federal** — a TAG on law's existing charge strings, not a new crime system (`data.js › FEDERAL`,
  matched as substrings, like law's own `addCharge` keys): securities fraud, insider trading, market manipulation, the
  big robbery jobs (armoured car, bank robbery / the bank heist, the casino cage, insurance fraud), bribing a public
  servant / BRIBERY (an official, not the kugel fund), smuggling, money laundering, racketeering. Other features add
  theirs: `ctx.fedprison.tag("CUSTOMS FRAUD")`; `ctx.fedprison.federal(charges)` answers. Everything else goes to the
  town jail exactly as before.
- **Getting there** — law's court is untouched until a JAIL verdict: law asks its sentence claimers (`law.onSentence(fn)`,
  a tiny additive hook in `law/service.js` + one line in `court.js`). A sheet with a federal charge → the judge's
  one line ("a FEDERAL matter — the marshals take it from here") → **the marshals' bus** (`bus.js`, a skippable ~9 s
  code-built scene: the bus on a pine road, the towers, the gate) → **Shlufy Pines Federal Camp** ("Club Fed" to the
  people inside — a parody, its own name and look).
- **The place** — ONE walk-in room on the interiors engine, built from boxes (`camp.js`, baked like the roadside rooms):
  the search at the gate (the arch beeps, CO Pinsky's wand — cartoon), her cell (a real bed, a desk + lamp, a window on
  the pines), the corridor with the count line, the mess hall + the commissary window, the library (the law library
  desk), the visiting room (the lawyer's phone, the agent's table), the laundry (the work detail), the yard behind a
  fence with a tower. No door out: the room is LOCKED (`def.locked` — a tiny additive hook in the engine) until she
  is released.
- **The sentence is a playable chapter** — a day is a schedule: count → breakfast → work detail → yard → dinner →
  count → lights out. Doing the slot that's up moves the calendar (`data.js › SLOTS`: 28 days a played day); nothing
  waits on real time. First sentence 84 days = 3 played days ≈ 8–12 minutes. Repeat / more federal charges → longer
  (cap in `SENTENCE`). A clean day earns good time.
- **Shorter, honest + crooked** — 📚 an appeal from the law library (three sessions, then file: a chance that shrinks
  each time) · 📞 her lawyer (a fee that climbs each use; may fail) · 🍖 CO Brisket "loses paperwork" (a price + a
  growing chance he's being watched: caught → more days + a write-up) · 🕴️ the agent (inform on someone: it always
  works and costs her — that person is an enemy outside, the yard goes cold). All are coin SINKS; nothing pays out.
- **Out** → `ctx.onegame.home()` (her porch, a fresh run). The bills outside: Mr. Zeitlin's letter at mail call says
  what highlife's statement really says (no second, hidden punishment).
- **Reload** — the term lives in `save3d.f.fedprison.term`; a reload drops her back in the camp, on the same day.

## Slices
1. the tag + the bus + the place + a playable sentence + the four ways to shorten it — LANDED 2026-12-21.
2. LANDED with slice 1 — contacts: four inmates (Marty Fishbein the fund man, Yossel the Pen the forger, Sal Moskowitz the family's
   accountant, Hershy Tarif the customs broker) — eat at his table / work beside him / a commissary favour → a contact
   (📱 Contacts row, a letter outside).
3. LANDED 2026-12-21 (second builder) — other players doing time share the yard, CLIENT-ONLY: `ctx.together.addShared("fedprison",
   () => "pines", { zone: "fedpr" })` — together's new ZONED rooms (one place for everyone wherever they came from: friends +
   strangers match by the instance alone) + multiplayer puts `me.w = ["fedpr", 0, 0, 0]` while she's in one (→ place room
   WTFEDPR). Seats (usables: the yard bench from its ends, the far mess table, the visiting chairs) — a friend sees her sit;
   a new face gets a CO's line; "walking the lap with …" when another player keeps pace (`ctx.together.mates()`, read-only).
   NPCs stay each screen's own (`sharedLife: false`). Test `fedprisonyard` (two strangers, the highway + Lakewood).
4. LANDED 2026-12-21 (second builder) — schemes (`schemes.js`): 🤫 "Plan something" on a contact's ✋ (Marty, Sal; once a term;
   not on Shabbos / Yom Tov; a CO may overhear → +10 days + a write-up). 📈 Marty → at release a letter names a ticker
   (stocks' `know` mark → finance's Commission reads a buy on it: INSIDER TRADING), ~15 min later its news on her world's tape
   (±6 %, 50/50 — worth 0 before costs). 🧮 Sal → a row at Velvel's shack: hot money through robbery's own `wash` at 80 (Velvel
   60), audit risk 25 % + 10 % a wash (≤ 85 %): caught → frozen + a MONEY LAUNDERING warrant (federal). `rules.simSchemes`:
   Sal 0.33 a hot coin over 8 washes vs Velvel 0.60 (each wash's EV ≤ 0.60); Marty −1.8 % = the no-tip trade's fees.

Fixes from the coordinator (2026-12-21): A.1 the cell's front is a low wall (no posts), the camera sees her face; A.2 the
camp khakis are REAL clothes pieces (`wear.js`: on at the gate, her own outfit back at release — saved, a souvenir after) so
other players see them too; A.3 only "SMUGGLING (FEDERAL)" is federal — highlife's cheese case (a 2,500 fine-sized case) and
trade's "UNDECLARED GOODS (CUSTOMS FINE)" stay with the town: federal time is for deep crimes, a wheel of cheese is a fine.

## Not here
No betting inside (no cards for coins or goods). No guns, no gore, no prison jokes of THAT kind, no child at anything
crooked, nothing holy as a prop. Dina's mode: nothing. US only (`ctx.region`). No new pop-ups.

## Hand-over (2026-12-21, after slices 1 + 2 landed — main 6d9313f)
**Done:** the federal tag (`data.js › FEDERAL`, `ctx.fedprison.tag/federal/isFederal`), law's `onSentence` claim (service.js
`SENTENCE_CLAIMS` + one line in court.js), the bus (`bus.js`), the camp (`camp.js`, locked via the engine's `def.locked`),
the played day (`SLOTS`) + good time, the four ways out (appeal / lawyer / Brisket / the agent — all sinks, `simulate`
proves 0 paid out), mail call (Zeitlin reads highlife's real `owing` / `behind`), reload → back inside, release → home,
contacts (`BOND`, `ctx.community.addContact` rows `fp_<id>`, letters on release, `ctx.fedprison.contacts()`).
Test `fedprison` (rules + a real trial + the day + contacts on the touch path, `hasTouch: true`). Pictures `3d/docs/qa/fedprison-*.png`.

**Left — slice 3 (other players in the yard):** adding `fedprison: () => "pines"` to `together/rooms.js › SHARED` is the
client half (it also makes `publicRoom()` send `d.in`), BUT `multiplayer/net.js › peersIn` matches `p.w.z` (the world
zone) and the relay's rooms-by-place (MULTIPLAYER.md step 3) put players in different towns in different rooms — two
players arrested in Lakewood and Midwood would never meet. Needed: while she's in the camp, her place on the wire is a
fixed zone so every prisoner lands in one room. CHECKED: it is CLIENT-ONLY — the place room is derived on the client
(`multiplayer/place.js › roomFor(w)`: zone `z` → room `"WT" + Z`; `net.js` ~line 136 joins it; ZONE_RE `[a-z0-9_]{0,16}`).
The recipe: (1) `multiplayer/index.js` where `me.zone` / `me.w` are set (~line 125): while `ctx.fedprison.serving` and
`ctx.state === "interior"`, `me.zone = "fedpr"`, `me.w = ["fedpr", 0, 0, 0]` (→ room `WTFEDPR`); (2) `together/rooms.js ›
SHARED.fedprison = () => "pines"` + where it calls `peersIn(id, inst, zone)`, pass `"fedpr"` for the camp; (3) a two-client
test like the other shared-room tests (grep `peersIn` / `publicRoom` in scripts/tests3d). No relay change. Then `sharedLife` can stay false (the NPCs stay each
screen's own); the yard's lap + the count stay personal.

**Left — slice 4 (schemes):** start from `ctx.fedprison.contacts()`. Ideas, each a GAMBLE with a sim (golden rule 5):
Marty's "early" tip → finance's side pocket / an INSIDER TRADING risk (`ctx.finance`/`ctx.stocks` — read their FEATURES
entries); Yossel's papers → robbery's big jobs (a cheaper / safer entry with a forgery charge risk); Sal's books →
laundering hot money at a better rate than Velvel's 60 % (with a growing RACKETEERING risk); Hershy's manifest → ci/trade's
customs (coordinate). A two-player job planned in the yard → partners (needs slice 3). Plotted inside as a ✋ row on
the inmate ("🤫 Plan something"), paid off OUTSIDE through the feature that exists; never coins handed over.

## Hand-over (2026-12-22, ci/smallthings — the big scheme)
**Done:** 🧶 the carpet job (Yossel's papers grown into the whole crew's plan; `carpet.js` / `carpetdata.js` / `carpetrules.js`, robbery's
`ctx.rob.addEntry`) and 📦 Hershy's manifest (`ctx.trade.manifest`). FEATURES › fedprison has the shape; `carpetjob` plays it end to end.
**Left:** a two-player version planned in the yard. A shape that fits: the mate (`ctx.together.mates()`) takes Marty's place on the
phone — both hold the same drawn facts (one small event when they shake on it), each does her own job at her own cage from her own
wallet, and a mate standing in the casino that night is worth `CARPET.phone`. Nothing of the other player's is ever touched.

## Hand-over (2026-12-21, after slices 3 + 4 — second builder)
**Left then (now done, above, but for the two-player one):** 🖋️ Yossel's papers (a forged pass for robbery's big jobs: a cheaper / safer entry with a FORGERY charge risk —
`ctx.rob` has no entry hook yet; ask ci/robbery) · 📦 Hershy's manifest (ci/trade's green lane — `trade/rules.js › greenStop`
takes `{ manifest }` once trade plays its slice 3; coordinate: the manifest lowers the stop chance but a stop is then
SMUGGLING (FEDERAL), EV ≤ declaring) · a two-player scheme planned in the yard (both inside → a crew job outside through
`ctx.law.crew` / partners; needs both online after release — design first). The schemes' EV numbers live in
`data.js › SCHEMES`; `rules.simSchemes` + the `fedprison` test assert them.
