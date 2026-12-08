# ci/phonestore — roadmap 59: 📱 the phone store, phone security + hacking, the feds

**Status (2026-12-07): APPROVED — the owner: "Use its picks" (every decision below as recommended: 3 = the radar buzz). Stage (a) LANDED + ON 2026-12-07. Stages (b) + (c): the full plan is §14–§18, APPROVED 2026-12-07 (the owner: "yes all that sounds good" — all ten picks in §18 as recommended); building stage (b) first, then (c). The owner also asked this session and `ci/purpose` to collaborate on taking it a step further.** The owner: "the phone store and phone system need to be really well
and must be really planned out. we also don't want any bugs in the experience." Nothing is on `main`. The branch holds a
working DRAFT (stage a + a sketch of stage b, switch OFF): a prototype to learn from, not the thing we ship. After the go we
build stage (a) only, prove every edge case below with a test, play it on a phone-sized page and with a pad, and only then
switch it on. Zero known bugs at switch-on.

---

## 1. What a player sees, stage by stage

**Stage (a) — the store.** On Kings Hwy in Midwood, the empty bank front whose sign already says "NOW A PHONE STORE —
coming soon" opens as **KUMQUAT**: lit windows with phones on white tables, a little orange kumquat logo over the door.
Inside: a bright white room, two long wooden tables of phones, the **Maven Bar** at the back. **Dovi the Maven** asks what
she needs (a new phone / a case / just saying hi). The phones table shows four phones, each with what it adds. She buys one:
her old phone counts as a discount (never coins back), and her phone gets better right away. Her 📱 on screen takes the new
phone's colour and shape; a case colour shows on the phone on screen and the one in her hand when she drives.

**Stage (b) — security + "hacking" (later, its own go).** A better phone unlocks the **📡 Remote**: from across the street she
can make a speed camera blink, turn a traffic light all red, or switch off a block's lights — the same things the tampering
feature already has. She plays a little tap-in-the-green game inside the phone while a "trace" bar fills; a better phone
traces slower (that's the "security"). Traced = City Hall sends a repair bill. Cartoon only, city boxes only.

**Stage (c) — the feds (later, its own go).** For players who do a lot of big crime: a made-up agency (its own silly name,
never FBI / CIA / NSA) that moves slowly — a van down the block, an agent asking neighbours, a knock at dawn — with bigger
but fair consequences.

---

## 2. Today's phone (the audit) — and what this touches

`features/phone` (ui.js, index.js, inbox.js, apps.js, style.js, look.js). Opens driving / on foot / inside a room; it
PAUSES the game; refuses in a cutscene, a dialog, a busy room, while carjacking; it does NOT refuse mid-chase. No battery
(the "battery" icon is her hearts). No Shabbos code. Dina's mode never has a phone (her states aren't phone states).

| On today's phone | Who owns it | Stage (a) touches it? |
|---|---|---|
| Home grid (Friends 5 · Map 10 · Jobs 15 · Messages 20 · Contacts 22 · Radio 30 · Camera 60), one 3×3 screen | phone + features | **No new app.** Only the handset's frame colour/shape (CSS classes on the card) |
| 🗺️ Map (lapmap: town map + places + `MAP_EXTRAS`); in a party the Map is together's `tgmap` | phone/apps.js, pins, together | **Yes** — new drawn layers on the town map (cameras, cops); must ALSO work on the party Map (parity) |
| Map › "your cars" list (2+ cars: where each is, how far, impound) | cars | No — and the tier list must not duplicate it (decision 3) |
| 💬 Messages (threads + pinned rows: Wallet, power, react, lottery 18+, tamper noise…) | inbox + features | No (no receipt text, no new rows) |
| 📞 Contacts, 💼 Jobs, 📻 Radio, 📸 Camera | community, hustle, play | No |
| Status bar (clock, signal / wanted stars, hearts as "battery") | phone/ui.js | No |
| Corner 📱 button, the pause menu's 📱 item, controller (Tab / touchpad / L3, B = back, D-pad focus) | phone | No |
| Phone sizes: default 300×610 · upright (`max-aspect-ratio:1/1`) · sideways (`max-height:520px`, 4–5 columns) · TV 440×900 | style.js / look.js | Frame colour only; must look right in all four |
| 3D phone in her hand (driving: when the phone opens / on a call) | journey/phone.js | Yes — the case colour (`caseTint`) |
| Save: `lulu3dSave › f.phone` ({hinted}, messages) | phone | **No** — the model lives in its own key `f.phonestore` |

**What NEVER changes for a player on the starter phone (the Kumquat Mini):** every app, row, button, size and layout above is
exactly as today; the frame looks the same as today's phone; nothing nags her to buy. The store is the only place a model
is sold.

---

## 3. Stage (a) — the store, in full

- **Name + look (its own, never a real mark):** KUMQUAT — a small oval orange fruit with a leaf, no bite. Phones: Kumquat
  Mini / 7 / 7 Pro / 7 Pro Max Ultra. Staff: Mavens (Dovi behind the bar, Rivky by the tables), a shopper at the demo table.
- **Where:** Midwood, Kings Hwy — the storefront NAMED "KINGS HWY SAVINGS BANK" (already "NOW A PHONE STORE — coming soon").
  While the switch is off it stays "coming soon"; no other front changes. Midwood only (decision 9).
- **Hours:** Sun–Thu 10–21, Fri 10–14, Sat night 20:30–24 (closed on Shabbos). Closed: the door rattles + one line with
  when it opens (no pop-up).
- **The door:** ✋ walks her in (the interiors engine). Mid-chase the door says "Not with the police right behind her!"
  (storefronts' own rule, which already covers claimed fronts).
- **Inside:** Dovi ASKS (golden rule 13): 📱 A new phone · 🎨 A case · 💬 Just saying hi · Not now. ✋ at the phones table
  opens the phones card directly. The card (the shops kit): four drawn phones, each with its price, the trade-in off, what
  it adds, and "In your hand" on hers.
- **Buying:** price = the phone's price − trade-in (30 % of the price of the phone in her hand, never more than the new
  price, never coins). Paid through `garage/buy.js › buyExtra` (pocket, then debit, then credit card — the wallet never goes
  below 0). Too few coins → the tile is greyed, Dovi's "not today" line, nothing changes. No going down a tier for money.
- **After buying:** the phone she traded in leaves her; the Mini is always hers (decision 4). The new phone's feature works
  at once. Dovi says one line; the shops kit's usual short toast with the phone's name (not a new pop-up).
- **Cases (the Maven Bar):** 6 colours + glitter, 15–40 coins, owned once, switching back to one she has is free; shows on
  the 📱 frame and on the phone in her hand.

## 4. THE ONE TABLE `PHONES` — what each tier really unlocks

| Model | Price | Adds (keeps everything below) | How it touches today's code |
|---|---|---|---|
| Kumquat Mini | — (hers) | Every app she has today | nothing |
| Kumquat 7 | 300 | 📷 **Speed cameras on the Map** — every camera in the town she's in, red when it's switched on now | `pins/map.js › TOWN_LAYERS` (new, additive list drawn when the Map draws) + the same on the party Map |
| Kumquat 7 Pro | 800 | 🚓 **Cop cars near her on the Map** — patrol cars + parked speed traps within ~400 m; on the highway one line "N cop cars near you" | `ctx.law.near(x, z, r)` (new, read-only) + a `MAP_EXTRAS` row |
| Kumquat 7 Pro Max Ultra | 2000 | 📡 **The radar buzz** — while she DRIVES, the 📱 corner button glows red (+ one soft rumble) when a cop car, a parked trap or a speed camera that's on is just ahead (~170 m, in front of her). No pop-up, no sound | a hud check 4× a second (`phonefx.js`), `ctx.law.near` + `ctx.cameras.sees` |

Every feature is drawn only when the Map is open (no per-frame cost). Numbers live in `features/phonestore/data.js`.

## 5. Save data + old saves

- Its own key `lulu3dSave › f.phonestore` = `{ model: "mini", owned: ["mini"], case: "none", cases: ["none"], bought, spent }`.
  Coins stay in the shared wallet (the 2D save) — spending shows in the classic game's coin count too.
- **Old save (no key):** she has the Mini, no case — exactly today's phone. **Broken / hand-edited:** `rules.sane()` repairs it
  (the Mini always back, an unknown model → her best owned one, an unknown case → none). Never throws.
- Rides in save codes / backups with the rest of `lulu3dSave`. A new game / reset clears it with everything else.

## 6. Friends (multiplayer, golden rules 6 + 11)

- The store is a SHARED room (friends walk in together, see each other inside) — `together/rooms.js`.
- Her model + case are hers: nothing is sent (decision 5: showing friends her case colour is a later, tiny add).
- In a party the Map is together's own Map — the tier layers must show there too (parity), or a 7 would be worth less with
  friends. Each player sees only their own phone's layers.

## 7. Dina, Israel, 18+, Shabbos, the app

- **Dina's mode:** nothing — no store, no layers, no case (her mode has no phone anyway).
- **Israel (`ctx.region`):** the store is in Midwood only. Her phone works abroad: the Map layers show whatever cameras / cops
  exist in the town she's in (none of today's Israeli towns have speed cameras → nothing drawn, no error).
- **18+ (`ctx.adult`):** nothing here is a bet — the store is for everyone, no 18+ gate.
- **Shabbos:** the store is closed (hours). Her phone's features keep working like the rest of her phone (decision 6).
- **The iPhone app:** web-only code, no native change, no version bump. A 2.1.0 app gets it over the air; a 2.0.0 app stays
  on its last copy (never sees the store; its save is untouched and works when it updates).

## 8. Stage (b) — security + hacking

The full plan is **§14** (and its edge cases §16, decisions §18). The first sketch is parked on `ci/phonestore-remote-sketch`.

## 9. Stage (c) — the feds

The full plan is **§15** (and its edge cases §16, decisions §18).

---

## 10. Edge cases → the test that proves each (stage a)

| # | Case | What must happen | Test |
|---|---|---|---|
| 1 | Old save with no phone data | Mini, no case, today's phone exactly | phonestore: boot a save without the key |
| 2 | Broken save (unknown model, Mini missing, case not owned) | repaired, no error | rules: `sane()` cases |
| 3 | Can't afford | tile greyed, Dovi's line, coins + phone unchanged | buy with 1 coin short |
| 4 | Pocket short, debit / credit covers it | paid exactly; never below 0 | buy with coins split pocket / bank |
| 5 | Credit card frozen | pays from pocket + debit, or refuses cleanly | phonestore + bankcards |
| 6 | Trade-in maths | exact coins off, capped, never coins back | rules + a real buy to the coin |
| 7 | Buying a lower tier | refused | rules + the card |
| 8 | Buying the phone she has | "In your hand", no charge | the card |
| 9 | Mid-chase at the door | refused with the line, she stays outside | start a chase, ✋ the door |
| 10 | Store closed (night / Shabbos) | door rattles + "opens …" line, stays outside | set the date / time |
| 11 | Walking out | back on Kings Hwy by the door, still in Midwood (not on the highway) | phonestore |
| 12 | Phone opened inside the store | opens (room free) / refused while the card is up, like any room | phonestore + qa26 |
| 13 | Each model's frame on all 4 phone sizes + TV | nothing overflows, controls ≥ 44 px, glyphs drawn | phoneui at 390×844 + 844×390 with each model |
| 14 | Map layers solo | cameras = the town's cameras; a cop car near her is drawn | phonestore |
| 15 | Map layers in a party | the same layers on the party Map | together / partyworld + phonestore |
| 16 | On the highway | one "cop cars near you" line, no town drawing | phonestore |
| 17 | Abroad | her model kept; layers draw nothing, no error; no store there | phonestore with region il |
| 18 | Dina's mode | no store (coming soon), nothing changes | phonestore + qa26's Dina check |
| 19 | Switch off | front back to "coming soon", her phone exactly today's | phonestore |
| 20 | A friend in the store | both see each other; each buys for themselves; nothing of hers sent | sharedrooms |
| 21 | Controller only | the door, Dovi's question, the card, buying, leaving — all by pad | phonestore (pad) + by hand |
| 22 | Case on the 3D phone in her hand | tinted while driving; plain with no case | phonestore |
| 23 | 2.0.0 / 2.1.0 app | no native change; `copy-web` stages every file | copy-web check + native test |
| 24 | Classic 2D | coins shared, nothing else touched | 2D smoke unchanged |

**Regression set on CI before switch-on:** phonestore, phone, phoneui, qa26, qa26b, sweepphone1–5, pins, cars, bank, bankcards,
storefronts, shops, shops2, shops3, sharedrooms, interiors, partyworld, together, law, cameras, core, platform, whatsnew.
**By hand:** 390×844 upright + 844×390 sideways (touch), a pad, desktop — the whole flow with each model.

## 11. Decisions for the owner

1. **Name + look:** KUMQUAT, the Maven Bar, Dovi the Maven — keep?
2. **Prices:** 300 / 800 / 2000 coins, trade-in 30 % — right for the economy?
3. **The top phone (Pro Max Ultra):** "Find My Car" mostly repeats the Map's existing car list. Pick one: (A) keep Find My Car
   (her parked cars become places she can ping); (B) a **radar buzz** — while driving, the 📱 corner button glows when a cop
   car or a speed camera is just ahead (no pop-up); (C) a **better camera** for the scrapbook (zoom + a few filters in photo
   mode). Recommended: **B**.
4. **Older phones:** when she trades up, the old phone leaves (it was the discount); the Mini always stays. OK, or keep every
   phone she bought so she can switch?
5. **Friends:** should friends see her case colour on her phone? Recommended: later.
6. **Shabbos:** store closed; her phone's Map layers keep working like the rest of her phone. OK?
7. **Stage (b):** the 📡 Remote as described (shares tampering's 3-a-day cap). OK to plan next?
8. **Stage (c):** the agency's name (e.g. "the Bureau of Beeps") and how hard the consequences hit (proposal: a big fine + a
   frozen card for a day + time; never taking her phone, homes or cars).
9. **Israel:** Midwood only for now — or a second Kumquat in Jerusalem / Tel Aviv later?

## 12. Hooks into other features (stage a; small, additive)
- `storefronts/data.js` NAMED row + `assign.js` (the `open` override only while the feature is on).
- `heist/bank.js › TOWN_INTERIORS` (+ "phonestore": else walking in leaves the town).
- `pins/map.js › TOWN_LAYERS`; together's party Map draws them too (to build).
- `law/service.js › law.near` (read-only).
- `journey/phone.js › caseTint`.
- `together/rooms.js` SHARED.
- (stage b, draft only) `tamper/index.js`: `raise(…, {via:"phone"})`, `check`, `traced`.

## 13. Built (stage a) — and what hand-play found
- Built as planned: the party Map layers (#15), the radar buzz on the top phone, the Remote kept OFF stage (a)
  (branch `ci/phonestore-remote-sketch` for stage b's own plan), all 24 edge cases in `phonestore` + `phonestore2`.
- Hand-play at 375×812 upright and 844×390 sideways found and fixed: Rivky stood in the upright card's camera
  (moved behind the phones table); the drawn phones covered the names on the store cards sideways (smaller
  pictures; #13 now checks both cards both ways); the KUMQUAT letters sat in Dovi's talking portrait (logo raised).
- The controller flow is #21 (the test harness's pad: D-pad, ✕/A, ○/B) — no physical pad on this machine.
- Follow-up (not the phone store's, every shop): Esc on any shop card opens Pause (Esc is "pause" in `input.js`,
  `app.js` pauses before the card sees "back"); Resume leaves the card closed. ○/B closes cards as it should.
- Line endings: `sw.json` stays identical to main's (no cache-first asset added); restore it after `sw-version.js`.

## 14. Stage 2 (b) — 📡 the Remote: tampering from her phone (LANDED + ON 2026-12-08)

**Status: APPROVED 2026-12-07 (all of §18 as recommended).** The owner approved the idea with the stage 1 plan ("use its picks", decision 7: the Remote, sharing
tampering's 3 a day) and asked for this full plan before any code (2026-12-07: "Yes, plan 2 and 3"). The parked sketch on
`ci/phonestore-remote-sketch` (`fa798db8`) proved the hooks work; it is a prototype to learn from, not what ships.

### 14.1 What a player sees and does, step by step

1. **She has a Kumquat 7 or better** and tampering is on where she is (Midwood or Lakewood; not Shabbos / Yom Tov / a quiet
   day, not abroad, not Dina's mode, not the tutorial). On a Mini nothing changes: the Mini never gets the Remote.
2. **No new icon on the home screen** (the owner: no phone clutter). The Remote lives in the 📱 **Map**, the app she already
   uses: a new layer, "📡 City boxes in reach", shows the city things her phone can reach as small drawn pins (a grey box,
   a green cabinet, a camera) inside a faint reach ring around her arrow. Out of reach = not drawn.
3. **She taps a pin** → the pin's row opens at the foot of the Map (never a pop-up): what it is, its street, its LOCK
   (🔒 1–3) and why it can't be done now when it can't ("your phone's too old for this lock" · "just fixed" · "the city's on
   edge (3 today)" · "already messed with"). A ready one shows **📡 Try it**.
4. **The little game, inside the phone screen.** A drawn ring with a green slice; a kumquat spins round it. She taps (or
   presses ✕ / A, or Space) when the kumquat is in the green. A lock 1 needs 2 good taps, lock 2 needs 3 (a faster spin),
   lock 3 needs 4 (faster, a smaller slice). A miss costs nothing but time.
5. **The trace bar** fills along the top the whole time: City Hall's IT guy ("Gary from City Hall IT") is looking for her.
   **A better phone is harder to trace**: each tier above the lock slows the bar (×0.75 a tier). The phone's frame shows a
   little 🛡️ badge with her phone's security (7: 1 · 7 Pro: 2 · 7 Pro Max Ultra: 3).
6. **In** (all taps before the bar fills): the phone buzzes once; when she closes the phone the block changes exactly as if
   she had held ✋ there: the lamps go out (junction box) / the crossing goes all red (signal cabinet) / the camera tickets
   nobody (camera lens), for tampering's own minutes, and the city crew comes as usual. **Nobody SAW her** (she did it from
   across the street), and nothing goes comically wrong on her (no ZAP from 50 m away).
7. **Traced** (the bar fills first): the phone shows Gary's face for a second, "Found you. Probably. Stop it." (a line, not a
   pop-up). Tampering's own repair bill for that box goes to City Hall's ledger under her name, that box goes on its
   cooldown, and it counts as one of her 3 for the day. No chase, no arrest: being traced is the BILL.
8. **The 4th try that day**: the pin's row says the city's on edge (tampering's own line) and 📡 Try it is greyed out.

### 14.2 What the phone can reach, and what each does (ONE table: `phonestore/data.js › HACK`, numbers only)

| City thing (already in `tamper/data.js › THINGS`) | Lock | Phones that can | Reach | What happens (tampering's own flag) |
| --- | --- | --- | --- | --- |
| 📸 a speed camera's lens (`lens`) | 1 | 7, 7 Pro, 7 Pro Max Ultra | 60 m | BLIND: tickets nobody for 6 min (`cameras` hook `camBlind`) |
| 🚦 a signal cabinet (`cabinet`) | 2 | 7 Pro, 7 Pro Max Ultra | 60 m | JAM: all red at that crossing for 3 min (`ctx.traffic`) |
| 🔌 a junction box (`box`) | 3 | 7 Pro Max Ultra | 60 m | DARK: the block's lamps, windows, cameras out for 4 min (law `copSight` / `copLook`, `homesVisit`) |

**Never on the list:** the fire hydrant (a wheel, not a computer), a parked car's alarm (someone's car), houses, shops,
people, other players, their phones or saves, the bank, City Hall's money, traffic lights she's driving through at that
moment (she has to be stopped or on foot to use her phone — the 📱 pauses the game anyway). The noise complaint stays the
📱 Messages row it already is. Cartoon only: a tap game and a funny IT guy, no real technique, no real words for one.

### 14.3 How it plugs in (no second copies)

- **`features/tamper` owns everything about the city things**: their sites (same ids for everyone), the 3-a-day count, the
  cooldowns, the flags, the crew, the bill, the relay notes friends get. The Remote only ASKS it. Three small additions to
  `ctx.tamper` (the sketch already proved them): `check(siteId, { via: "phone" })` → "" | live | cool | edge | need;
  `raise(siteId, { via: "phone" })` (nobody saw, nothing goes wrong, no item needed); `traced(siteId)` (the bill + the
  cooldown + the count, no flag). `finish()` learns `via: "phone"`; everything else in tamper is untouched.
- **`features/phonestore`**: `data.js › HACK` (lock, reach, taps, spin, trace speed per tier), `rules.js` (pure: can this
  phone do this lock, the trace speed for a tier, the tap window), `remote.js` (the Map layer + the row + the game).
- **The Map**: one more `TOWN_LAYERS` / `MAP_NOTES` entry (the same way stage 1 added cameras and cops), so it shows in the
  friends' Map too.
- **Law / court**: nothing new. A traced try is tampering's bill (City Hall's ledger, `ctx.cityhall.tax`), not a charge.
- **Power** (`features/power`): nothing. Power's favours only ever lose camera *tickets*; they don't touch tampering and give
  the Remote no discount.
- **React** (`features/react`): nothing new. Tampering doesn't feed react today, and the Remote stays the same (a box isn't a
  person who could gossip).
- **Bank**: nothing (the bill goes through City Hall's ledger like tampering's).
- **Phone apps** (roadmap 63, `features/apps`): the Remote is NOT an app and no app can reach it. The App Store's own rules
  forbid any row that touches the law's state or anything like hacking, and its actions are only a Map ping, clearing it
  and the radio. Its plan reserved a home-screen slot for "the phone store's later Remote"; with the Remote inside the Map,
  that slot stays free (I'll tell the App Store session). Nothing in `features/apps` changes.

### 14.4 Friends (multiplayer)

- The boxes are the world's: a block she darkens from her phone goes dark for every friend in that town, exactly like the
  ✋ (tampering's relay note, which never carries who did it). A friend standing in the dark block gets the dark (fewer
  eyes on them too): nothing is ever done TO a friend, their phone, their save or their account.
- Friends see the flag and the crew; they never see her Remote screen, her phone's security or a trace.
- Two players trying the same box: the first one in wins; the second's row says "already messed with" (tampering's `live`).
- Each player has her OWN 3 a day (tampering's count is per save), as with the ✋.

### 14.5 Dina, 18+, Israel, Shabbos, old saves

- **Dina's mode:** off (no layer, no row, nothing). Dina's mode gets nothing new.
- **`ctx.adult`:** not needed (tampering isn't 18+; this is the same cartoon mischief).
- **Israel (`ctx.region`):** off abroad, like tampering. Jerusalem / Tel Aviv have no city boxes.
- **Shabbos / Yom Tov / quiet days:** off, like tampering (the layer hides; a game already open on Friday afternoon ends
  with nothing done).
- **Old saves:** nothing new is saved by the Remote except one count for the scrapbook (`hacks`); a save without it is fine.
  Tampering's own save (`day`, `n`, `cool`) is shared, so ✋ and 📡 count together.

### 14.6 Never a coin source (golden rule 5)

Nothing in the Remote pays: a flag only makes the jobs that already exist easier (a camera that tickets nobody, a dark
block for a quiet getaway). The count is tampering's 3 a REAL day for ✋ and 📡 together; a traced try counts too (so trying
again and again is not free); each box keeps its cooldown. A traced try costs her the repair bill.

## 15. Stage 3 (c) — 🕴️ the Bureau of Beeps: the feds (APPROVED 2026-12-07; after stage 2)

**Status: APPROVED 2026-12-07 (all of §18 as recommended; built after stage 2). BUILT 2026-12-08, ON since 2026-12-08 (`?bureau=0` off)** — `features/phonestore/bureaurules.js`
(pure) + `bureau.js`, its own switch `data.js` › `BUREAU` (lands OFF, `?bureau=1`); the two small hooks it needed: `ctx.bank.hold(ms, why)`
and `ctx.law.serveFed(total)`; test `bureau` (B1–B24 below). What landed differently from the text below, on purpose: the case keeps
steps 0–2 (the knock isn't a stored step: it's the moment step 2 meets her at home) and no van spot (the van finds a free kerb
each time the town builds); no new law charge (the fed stay skips the court, so a charge would never be read); the "🎧 click on
her calls for a day" and the neighbour's line are not built (one row + the van + the agent's mutter say it already). The lawyer
cuts the fine by 25 % + a quarter of his skill (`mitig`) and the stay to 25 sentence-days. Already agreed with the stage 1 plan: the suggested
agency name, coming slowly (the van down the block, the knock at dawn), only for a big crime record; a big fine, a frozen
card for a day and a short stay; never her phone, homes or cars.

**The agency:** the **Bureau of Beeps** ("the Bureau", "B.O.B." on a clipboard in small letters) — the stage 1 plan's suggested name, approved. Made
up from nothing real: never "Federal Bureau of…", no real three letters, no real badges or seals, no politics, no real-world agency's look. Grey suits, sunglasses
indoors, one agent who is very proud of his clipboard (Agent Fishel Feinkuchen) and one who eats sunflower seeds (Agent
Ruthie Brack). They are polite, slow and a bit ridiculous; the threat is real only in what it costs.

### 15.1 What a player sees and does, step by step

The Bureau only ever looks at a player with a **big record** (15.2). Everyone else never meets it. It is slow on
purpose, in four steps, each one something she can SEE and answer by playing — never a pop-up, never a surprise game-over.

1. **Quiet (the case opens).** Nothing visible yet. The case file only starts when her record crosses the line (15.2).
2. **Noticed — the line clicks.** A 📱 row in Messages from "Unknown": a single click sound and "…hello? Is this thing
   on? FISHEL, IS THIS THING ON?" Then, for the next real day, her phone calls have a faint click (a drawn 🎧 in the
   phone's status bar). It says: someone's interested. She can ignore it or lie low (15.2: the case cools).
3. **Watched — the van.** A plain white van ("FLOWERS & PLUMBING & FLOWERS") parks down her block in Midwood, two doors from
   her house, and stays for a real day. Two agents sit in it eating sunflower seeds; walk up and ✋ the window and they
   pretend to be florists ("Lovely… tulips. We sell tulips. And pipes."). A neighbour's line when she walks past: "A man in a
   suit asked me what time you get up. I said NEVER." Friends who visit her block see the van too (15.4).
4. **The knock — at dawn.** The next time she starts a play session at home or walks into her house between 5 and 9 in the
   morning (the game's own clock; if the game's day clock isn't running, simply the next time she comes home) with the van there, the knock comes: a cutscene at her front door, Agent Feinkuchen with
   his clipboard, Agent Brack behind him. They read her the case (her own crimes as funny one-liners from the court's
   charge lines). Then they ASK (golden rule 13: desks ask) —
   - **"Fine. I'll come quietly."** → the penalties below, a little lighter (she cooperated).
   - **"I want my lawyer."** → the court's own lawyer tiers (paid as today); a good lawyer cuts the fine; then the same.
   - (Later, if the owner wants it — decision S8: **"…is that a FLOWER van?"** = run: a slow, silly two-block foot chase with
     the two agents. Not in the first landing: one more moving part we'd have to make bug-free.)
5. **The penalties** (the owner's pick, fair and playable):
   - **A big fine** — 20 % of what she has (pocket + bank), at least 150 and at most 1,500 coins (a lawyer or coming quietly
     takes 25 % off), taken the way the court already takes a fine: pocket first, then the bank. Never below 0, and never a
     debt: if she has less than the fine, she pays what she has.
   - **Her credit card frozen for a real day** (the bank's own freeze; debit and cash still work).
   - **A short stay** — the jail she already knows (the cell, the cellmate, mash ✕ to do the time), shorter than a normal
     sentence (about a minute of play); no escape try and no bail this time ("Bureau walls, sweetie. Very thick."). She walks
     out at her own front door, and her car is still where she left it (today's serving-time exit impounds the car — this one
     must not).
   - **Never** her phone, her homes, her cars, her shops, her items, her save. Nothing deleted.
6. **After.** The case closes (it starts from zero again, 15.2). A letter in her 📬 from the Bureau: "Case closed.
   Please stop. Warm regards, F. Feinkuchen (Agent)". The scrapbook gets one sticker: "Met the Bureau".

### 15.2 The case file — derived, never a second record
The case is NOT a new copy of her crimes. It reads the records the game already keeps and stores only where the Bureau's
story is.

- **The record it reads:** `ctx.memory.notoriety()` — the game's existing "how notorious is she" score (arrests ×3, escapes ×2,
  carjacks ×2, the most stars she's had ×2, ER visits, offences), which already gives the titles *Upstanding citizen → Local
  menace → Person of interest → Most wanted → Folk legend*. Plus, from stage 2, the times her Remote was TRACED (the phone
  store's own `traced` count — `ctx.phonestore.remote.traced()`).
- **The line ("a big record"):** her notoriety reaches **Most wanted (20 points)** AND she has added at least 6 points since
  the Bureau last closed a case on her (decision S4). So a first offence never does it, an old record alone never does it,
  and after a knock she starts again from where she was.
- **What the Bureau saves** (one small key of its own): `{ step 0–3, base (her score when the last case closed), at (when this
  step started, world clock), knocks (how many times, for the scrapbook), van (the kerb spot) }`. Nothing else. A missing or
  broken one = step 0 with `base` = her score now (so an old save is never surprised by a knock).
- **Timing (real days, like tampering's 3 a day):** step 1 (the line clicks) the day she crosses the line; step 2 (the van)
  one real day later if she's still over it; step 3 (the knock) when she next comes home in the morning with the van there.
  A step only moves while she plays.
- **Lying low works:** 3 real days with no new points (nothing added to notoriety, nothing traced) and the case goes back one
  step (the van drives off; the clicking stops). The Bureau "loses interest": she can always get out by playing it straight.

### 15.3 How it plugs in (no second copies)
- **Law** (`features/law`): one new charge, registered the way tampering registers its own (`ctx.law.addCharge`):
  "BEING A WHOLE THING (FEDERALLY)", with its cop / court lines. The stay is law's own jail scene with one new option from
  this feature, `fed: true`: no escape try, no bail, a shorter stay, and the exit at her front door WITHOUT impounding the
  car (today's serving-time exit always impounds it, which would break "never her cars"). The fine uses law's own
  `levyCoins` (pocket, then `ctx.bank.levy`). A conviction is counted like any court verdict.
- **Bank** (`features/bank`): ONE small addition, a timed hold `ctx.bank.hold(ms, why)`: while it lasts her credit cards are
  frozen exactly as the bank's own freeze does (no card payments, no new credit), but her credit score and "missed payments"
  are untouched, and debit + cash keep working. After a real day it lifts by itself. (Today the bank can only freeze through
  missed payments, which would hurt her score: wrong for this.) The bank's row says "❄️ Frozen until …".
- **City Hall:** nothing (the fine is taken at the door; no ledger line, so no debt).
- **Power** (`features/power`): the Bureau is above City Hall, so none of power's favours stop it ("The mayor called. We
  don't take the mayor's calls."). The knock counts as one of power's own scandals (`ctx.power.scandal()`) if she has
  standing: the papers notice.
- **React** (`features/react`): the knock is one deed (`ctx.react.did("bureau", { feared: +1 }, …, "law")`): the town heard.
- **Stage 2 (the Remote):** traced tries feed the case (above). On a 7 Pro Max Ultra the radar buzz also glows for the van on
  her block (it counts as "a cop up ahead"): the best phone gives a heads-up, nothing more.
- **Phone + letters:** the line clicking is a row in 💬 Messages (`ctx.phone.inbox.post`, an "Unknown" thread that's kept);
  the "case closed" letter is a row too. No pop-ups, no new icon.
- **The van + the agents:** a kerb spot near her house (`ctx.town.curbSpot` next to `ctx.town.spot("luluHome")`), a van model
  made like the other street cars (one Blender asset), two agents from the people kit (`spawnPerson`). The knock is a short
  scene at her front door, the way the family's door scenes already work.
- **Phone apps** (roadmap 63): nothing in this landing. Later, maybe ONE read-only row for her own apps (`record.bureau`,
  the step 0–3, under the App Store's existing "record" permission, added through its own `ctx.apps.sdk.add`): never
  anything that acts, never anything about another player. Only with the owner's word (decision S9).

### 15.4 Friends (multiplayer)
- **Friends see the van.** Parked near her house, the van is "her business shown as a puppet" (golden rule 11's cheapest way,
  `ctx.mp.showMine`, 0 extra messages): a friend who comes to her block sees the white flower van with two agents in it.
  They never see her case, her step, her fine or her frozen card (her own results stay hers).
- **Nothing is ever done to a friend.** The agents never talk to, follow or knock for a friend; a friend's record doesn't
  count toward hers; two friends with big records each have their own case.
- **In a party the knock waits.** Her house is family-only (not a shared room), and a stay would pull her out of the party
  mid-game. So in a party the van can still be seen, but the knock waits until she plays solo again (decision S7). Friends
  are never frozen or pulled into her scene (golden rule 6).
- **The online wanted board** already lists her charges after an arrest; the Bureau's arrest shows there like any other.

### 15.5 Dina, 18+, Israel, Shabbos, old saves
- **Dina's mode:** none of it exists (Dina's mode gets nothing new).
- **`ctx.adult`:** not needed. Jail, court and fines are already in the game for everyone, cartoon only; nothing here is a
  bet, a drink or anything 18+.
- **Israel (`ctx.region`):** the case PAUSES abroad (no clicks, no van, no knock). It doesn't count as lying low either: she
  can't escape a case by flying away. The van waits in Midwood.
- **Shabbos / Yom Tov:** nothing happens (no row, no knock; the van isn't on the block). The case doesn't move. Nothing holy is
  part of it in any way.
- **Old saves:** no Bureau key = step 0 with `base` = her score now. A player who's already "Most wanted" on day one is never
  knocked for her past: she must add 6 new points first.

### 15.6 Never a coin source (golden rule 5)
The Bureau only ever TAKES (a fine, a day's hold, a stay). Nothing pays: no reward for lying low, no bounty for anyone, no
"tip off the Bureau about a friend". The fine is never below 0 and never a debt. The scrapbook sticker is just a sticker.

### 15.7 Room for later (nothing built)

- **Insider trading** (`ci/careers`, 2026-12-08: the owner's "eventually" rows 65–67 in AGENTS §2b — a secretary, scandals,
  a play-coin stock market where player businesses "go public"): if that market is ever built, a tip leaked by a
  secretary and traded on could be one more thing that feeds the Bureau's case, the way the Remote's traces do. Same
  rules: derived from that feature's own record, never a second copy; only her own trades; nothing pays.
- **Purpose's ties** (agreed 2026-12-07, `3d/docs/next/ci-purpose.md` › "With the phone store"): real days abroad count as
  CLEAN days (this replaces "paused" in 15.5 / B15 — lying low in Israel works); a knock morning that finds her home empty
  (a night at the hotel / another home of hers) doesn't advance; a change of look + car out of sight
  (`ctx.purpose.lookKey()` / `carKey()`, `purpose:disguise`) makes the van wait one real day, once a step. The Bureau
  gives `ctx.phonestore.bureau()` → `{ step }` and the event `phonestore:bureau { step }`.

## 16. Edge cases → the test that proves each (stages 2 + 3)

Two new test files, the stage 1 way: `phonestore3` (the Remote) and `bureau` (the Bureau), plus the pure rules in Node
(`phonestorerules` grows). Every row is a check; none is "we'll see".

**Stage 2 — the Remote**

| # | Case | What must happen | Test |
|---|---|---|---|
| R1 | A Mini | no layer, no row, nothing | phonestore3: Mini → the Map has no 📡 layer |
| R2 | Each phone × each lock | 7: camera only · 7 Pro: + signal box · Max: + junction box; the rest say "too old for this lock" | rules + the row for each |
| R3 | Out of reach (> 60 m) | not drawn, not doable | phonestore3: stand 61 m away |
| R4 | The trace speed per tier | ×0.75 each tier above the lock, exactly | rules |
| R5 | In | tampering's own flag (dark / jam / blind) with its minutes; crew comes; counts 1 of 3 | phonestore3 + tamper's checks of the flag |
| R6 | In from the phone | nobody "saw" her: no chase, no charge, nothing goes wrong on her | phonestore3: a cop 10 m away, still no chase |
| R7 | Traced | tampering's repair bill on City Hall's ledger; that box on cooldown; counts 1 of 3; no flag; no chase | phonestore3 |
| R8 | The 4th that day (✋ and 📡 together) | refused with tampering's "on edge" line; nothing raised | phonestore3: 2 ✋ + 1 📡, then 📡 |
| R9 | A new real day | the count starts again; cooldowns stay | rules: `roll()` with the 📡 |
| R10 | A box already messed with / on cooldown | "already messed with" / "just fixed"; Try it greyed | phonestore3 |
| R11 | Shabbos / Yom Tov / a quiet day | no layer; a game open on Friday at sundown ends with nothing done | phonestore3: set the date mid-game |
| R12 | Abroad (Israel) | no layer, nothing | phonestore3: `region il` |
| R13 | Dina's mode | nothing at all | phonestore3 |
| R14 | Mid-chase / wanted | Try it refused ("not now — they're LOOKING for you") like the store's door | phonestore3: a chase, then try |
| R15 | Controller only | pin → row → Try it → the taps (✕ / A) → close, all by pad | phonestore3: the harness's pad |
| R16 | Upright + sideways, every phone | the game fits the screen, taps ≥ 44 px, nothing overflows | phonestore3 at 390×844 + 844×390 |
| R17 | A friend in the dark block | the friend gets the dark (tampering's relay note, no name) | partyworld-style two-page check |
| R18 | Two players, one box | first in wins; the second sees "already messed with" | two pages, the relay |
| R19 | No coins, ever | coins before = after (a traced try: minus exactly the bill, as City Hall's line) | phonestore3 + the apps' coin sweep idea: run 50 tries |
| R20 | Old save | no new key needed; the scrapbook count starts at 0 | phonestore3: boot an old save |

**Stage 3 — the Bureau**

| # | Case | What must happen | Test |
|---|---|---|---|
| B1 | A clean player / a first offence | never a case | bureau: score 0 → 19 |
| B2 | Already "Most wanted" in an old save | no case until 6 new points | bureau: boot a save at 30 points |
| B3 | Crossing the line | step 1: one "Unknown" row, kept, no pop-up | bureau |
| B4 | One real day later | step 2: the van at a kerb near her house, two agents in it; ✋ the window = the florist lines | bureau: the clock + a look at the street |
| B5 | Lying low 3 days | back one step (the van drives off) | rules + bureau |
| B6 | The knock | only at home, in the morning (5–9) with the van there; she's asked (2 answers) | bureau: come home at 10 → nothing; at 6 → the knock |
| B7 | "Come quietly" | the fine (20 %, 150–1,500, −25 %), the hold, the short stay, the exit at her door | bureau, to the coin |
| B8 | "My lawyer" | the court's lawyer tiers and their fees; the fine −25 % | bureau |
| B9 | Too little money | pays what she has; never below 0; no debt; no ledger line | bureau: 40 coins, empty bank |
| B10 | The hold | credit cards refused for a real day, debit + cash work, credit score + missed payments untouched; lifts by itself | bureau + bankcards |
| B11 | Her car after the stay | exactly where it was, not impounded | bureau |
| B12 | Never her phone, homes, cars, shops, items | all unchanged after a knock | bureau: compare before / after |
| B13 | After | case closed (base = her score now), the letter row, the sticker; no new case until 6 more points | bureau |
| B14 | Shabbos / Yom Tov | no row, no van, no knock; the case doesn't move | bureau: set the date |
| B15 | Abroad | paused; not lying low; the van is there on landing | bureau: `region il` across 4 days |
| B16 | Dina's mode | nothing at all | bureau |
| B17 | In a party | the van can be seen; no knock until solo; friends never touched | bureau + a two-page check |
| B18 | A friend sees the van | drawn at her kerb from her update (no extra messages) | two pages |
| B19 | Mid-chase when the knock would come | waits (never two arrests at once) | bureau |
| B20 | The 7 Pro Max Ultra | the radar glows for the van on her block | bureau |
| B21 | Power: the mayor's friend | no favour stops it; one scandal at the knock | bureau + power |
| B22 | Broken Bureau save | repaired to step 0, no error | rules: `sane()` |
| B23 | Controller only, upright + sideways | the knock's question answered by pad; the scene fits both ways | bureau |
| B24 | No coins, ever | the Bureau never adds a coin anywhere | bureau: coins only go down, never up |

## 17. Risks, and the brake on each

| Risk | The brake |
| --- | --- |
| The Remote makes tampering too easy (from across the street, nobody sees) | the trace (a real bill), the same 3 a day as the ✋, the lock tiers, 60 m reach, each box's cooldown |
| A player feels "hacking" is real-world how-to | a tap-the-green game and a funny IT guy; no real words, no real techniques; only the game's own boxes |
| The Bureau feels unfair or scary | 4 slow visible steps; only a big NEW record; lying low always works; cartoon agents; never her phone, homes, cars, save |
| A knock at a bad moment (mid-job, mid-chase, in a party) | only at home, in the morning, solo, not mid-chase, not on Shabbos / abroad |
| A player loses a lot of coins | 20 % with a 1,500 ceiling, −25 % for a lawyer or coming quietly, never below 0, never a debt |
| Touching other features' files (law, bank, tamper) | each change is one small additive option, owned and tested where it lives (law `fed: true`, bank `hold`, tamper `via: "phone"` + `traced`) |
| Bugs at switch-on | the stage 1 way: land OFF, the full test files green, hand-play upright / sideways / pad, then ON with ONE note |

## 18. Decisions for the owner (stages 2 + 3) — my pick first on each

1. **S1 — Where the Remote lives:** inside the 📱 Map (city boxes in reach as pins), **no new icon** on the home screen.
   *Recommended: yes* (you asked for no phone clutter).
2. **S2 — What each phone can reach:** 7 = speed cameras · 7 Pro = + traffic-light boxes · 7 Pro Max Ultra = + junction
   boxes (whole-block blackouts). *Recommended: yes.*
3. **S3 — Does a traced (failed) try use up one of the 3 a day?** *Recommended: yes* (otherwise trying again and again is free).
4. **S4 — When does the Bureau start?** At "Most wanted" (the game's own notoriety title) AND 6 new points since the last case.
   *Recommended: yes.*
5. **S5 — How hard it hits:** 20 % of her coins + bank (at least 150, at most 1,500; 25 % off with a lawyer or coming
   quietly), credit cards frozen for 1 real day, a short stay (~1 minute), car NOT impounded. *Recommended: yes.*
6. **S6 — Lying low:** 3 real days clean = the Bureau backs off one step. *Recommended: yes.*
7. **S7 — In a party:** friends can see the van, but the knock waits until she plays solo. *Recommended: yes.*
8. **S8 — A "run for it" answer at the knock** (a silly chase with the agents): *Recommended: later*, after both stages are
   live and bug-free.
9. **S9 — Phone apps:** let her own apps read her Bureau step (read-only, her own data). *Recommended: later.*
10. **Build order:** stage 2 first (land off → test → hand-play → on), then stage 3 the same way. *Recommended: yes.*

The short version for the owner: "use its picks" again = all ten as recommended.

## What's New note (ready for switch-on day)
```js
{ id: "phonestore", date: "<the day>", kind: "big", emoji: "📱", title: "Kumquat is open",
    text: "The phone store on Kings Hwy is finally open. Trade up your phone and it does more: speed cameras, cops nearby, and more." },
```
