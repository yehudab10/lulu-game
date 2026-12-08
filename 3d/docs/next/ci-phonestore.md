# ci/phonestore — roadmap 59: 📱 the phone store, phone security + hacking, the feds

**Status (2026-12-07): APPROVED — the owner: "Use its picks" (every decision below as recommended: 3 = the radar buzz). Stage (a) LANDED + ON 2026-12-07; (b) and (c) come back to the owner as their own plans.** The owner: "the phone store and phone system need to be really well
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

## 8. Stage (b) — security + hacking (later; its own go)

On tampering's table (`features/tamper` THINGS): a 📱 app "📡 Remote" on a 7 and up; each city thing has a LOCK (speed camera
1 · traffic light box 2 · junction box 3) her phone's tier must meet; a drawn timing ring inside the phone (tap when the
kumquat is in the green), more taps + faster for a higher lock; a trace bar fills — every tier above the lock makes it
slower (SECURITY); in = tampering's own result (dark block / red light / blind camera) and counts in tampering's 3 a day;
traced = City Hall's repair bill + that thing on cooldown. Off whenever tampering is off (Shabbos, abroad, Dina, a quiet
day). Never real techniques; only the city's own boxes — never a person, a home, another player, their save or their phone.
Nothing pays. (A working sketch is on the branch; the home grid must stay one 3×3 screen with it.)

## 9. Stage (c) — the feds (later; its own go)

From roadmap 59: a made-up agency (own name, no real three letters, no politics); only for a record of big crime (a
threshold, never a first offence); slow and visible — a van down the block, a line tap she can notice (a 📱 row), an agent
asking neighbours, then a knock at dawn; consequences fair and playable: a big fine through City Hall's ledger, a frozen card
for a real day, a longer sentence played as time — never a deleted save, never below 0 coins, never her phone, homes or cars
outright (decision 8); ways out are play (lie low abroad, a lawyer, a deal). Friends see the van. No pop-ups.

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

## What's New note (ready for switch-on day)
```js
{ id: "phonestore", date: "<the day>", kind: "big", emoji: "📱", title: "Kumquat is open",
    text: "The phone store on Kings Hwy is finally open. Trade up your phone and it does more: speed cameras, cops nearby, and more." },
```
