# ci/robbery — free-world crime: rob places and people (roadmap 73)

Owner, 2026-12-20: "make more free world crime available for the player … ways to rob places and people ofc with risk
and potential upside … connect things more." Golden rules 5 › Corruption may pay and 14 govern every coin and every
"no". NOT a new crime system: `features/robbery/` → `ctx.rob` is one thin layer that plugs into the rooms, the street,
law, underworld, react, the family and the rest through THEIR hooks.

## 1. Landings (each one playable, behind `robbery/data.js › SWITCH.<landing>` until its tests are green)

| # | what a player can try | new pieces |
|---|---|---|
| 1 | 🍕 **the pizza shop's till** (both towns) — ✋ CASE IT (how full it is at this hour, who is on) then three ways: 🤫 **sneak** (wait for his back to turn: the till's drawer), 🗣️ **talk** (the "health inspector" con — a bluff he may see through), 🫵 **stick-up** (a note slid across the counter; he hands it over, shouts, or swings a ladle). 🤏 **pickpocket** a passer-by on any sidewalk (they may notice, shout, run after her, or remember her). The take is 🔥 **HOT money** (a purse of its own), cleaned at a loss at Velvel's. The wanted core: a witnessed job = a description on the town's board + law's warrant + underworld heat + react's deed. The long-run sim test. | `robbery/` (data, rules, till, pocket, hot, status), tests `robberyrules` (+ the sim), `robbery` |
| 2 | Any till that the world shows: the makolet, the bakery, the arcade's cash office, the gas station's kiosk — the same three ways, each place's own lines + till size. The fat-envelope mark leaving the bank. The dropped-wallet con. | data rows + per-room adapters (`interior:enter` → `rt.hot`), the bank's door |
| 3 | People II: the mugging by threat (a bluff — the rolling pin), the car break-in (a parked town car's glovebox), the porch package (crime's porch pirate turned hers). | `people.js` |
| 4 | The family's turf: a job on their block owes tribute (a person comes to collect), tips, a crew, a getaway driver, the fence (cleans hot money better than Velvel); they come for freelancers. A friend as lookout / driver (partners' existing fields). | through careers' family (hook asked) |
| 5 | The big jobs: the armoured truck on its round, an ATM, the casino cage. Nebech Mutual pays the robbed shop (and can be defrauded). The Shmooze's blotter. Cop / DA / judge / reporter roles see the crimes as their work. Secrets' rings robbed / rob back. | hooks asked of careers / corporate / secrets |

## 2. Risk + upside — numbers against an honest hour

An honest hour of play earns **~150–250** (earn: a shift 125–175, the first job +100; careers ≤ 500 a real day;
secrets' figure). A crime must be a GAMBLE whose long run loses when farmed.

**The take** (`data.js › TILL`): what is really in the till at that hour, from the world's clock (`core/daytime`):
a float of 15 + what the shop has taken since it opened, peaking after the lunch rush and at closing; a till robbed
today holds only what came in since (the owner banks it: the world runs dry). Pizza: 20 (morning) … 70 (closing). The
three ways take a share: sneak ≤ 60 % (a fistful from the drawer), talk 40–70 % (the "fine" he pays), stick-up 100 %.
Pickpocket: 3–14 a wallet (a man in a suit more, a bochur almost nothing).

**The risk** — each way has its base chance of going wrong, raised by everything the world sees:
- the place's own memory (`S.alert[place]`: +0.12 per job there, +0.25 when seen; calms 0.05 a played day) — a shop
  robbed twice has the owner watching the till;
- her NAME: one crime-status ladder (below) — a known thief is watched;
- the patrol lever: `ctx.policy.here("patrol")` (0.7–1.3) scales the cop's arrival;
- witnesses in the room / on the street (each person in view); a friend as lookout halves the cop's surprise (L4);
- the way: sneak 0.25 · talk 0.30 · stick-up 0.20 (it works more — but it is always seen: a description at once).

**Going wrong** costs: the cop on the beat (law's foot chase with the charge — ROBBERY (CARTOON) / PICKPOCKETING /
IMPERSONATING AN INSPECTOR); caught = the take seized + the hot purse seized + court (a fine sized 2 × the take, the
usual bail / jail); not caught = a warrant on file (law's `addWanted`, lasts until a judge) + her description on the
town's board for 3 played days.

**HOT money**: every take goes to `S.hot`, never the wallet. Arrested with it → seized. Cleaned at Velvel's garage at
**55 %** (L1), the family's fence at 70 % (L4), the casino's chips at the house edge (L5). So a 70-coin till is ~38
clean coins on a good day.

**The sim test** (`robberyrules`): 2,000 seeded careers × 60 jobs each, a job every played hour, the risk growing as
above, with the fines, seizures and lost hour in jail (counted at the honest hour). It proves: (a) one careful job a
day has a small positive expectation — it may pay; (b) a job every hour (farming) has a NEGATIVE expected value per
hour after the first few, and the total over 60 jobs is below zero; (c) a SMALL job (a till, a wallet) never pays more than one honest hour.

**Coordinator, 2026-12-20:** the big jobs (the fat envelope, the armoured truck on its round, the casino cage on count
night) may pay SEVERAL honest hours ONCE, rare by the world's own schedule, with risk to match (hot money, a wanted level
that lasts days, jail); the sim proves farming loses and the long-run average of careful play is small. And getting caught
is a scene, not a bill: run, bribe (underworld's crooked cop), talk, or court (L2+).

## 3. The crime-status ladder (one number for everyone)

`ctx.rob.status()` → 0–5 (clean · a face they know · a known thief · wanted · notorious · public enemy), computed from
what already exists: underworld heat (0–100), law's open warrants, react's "crooked" facts for the block / precinct,
and her own robbery record (jobs seen in the last 14 played days). Robbery WRITES only through those features' own
calls (`ctx.underworld.addHeat`, `ctx.law.addWanted`, `ctx.react.did`). It is read by: the risk above, people's lines
("aren't you the girl from the pizza place?"), the family (L4: a known thief gets jobs offered), careers' desks (a
record a job reads — asked, L4).

## 4. Connection map

| feature | robbery reads | robbery gives back | through | hook |
|---|---|---|---|---|
| interiors (pizza, bakery, makolet…) | the room's keeper, spots, `rt.choose / say / bubble / pay` | a ✋ TILL hotspot + the staged job | `interior:enter` + `current()` → `rt.hot(...)` | EXISTS |
| homes' crowd | the passer-by near her | the pickpocket's reaction (notice, shout, flee) | `ctx.homes.pedNear(x, z, r)` → a handle | ADD (small, additive in `crowd.js`; not one of ci/insides' files) |
| law | chase / arrest / warrants / court lines | ROBBERY / PICKPOCKETING / IMPERSONATING charges + their court lines | `ctx.foot.startChase`, `ctx.law.addWanted`, `law/data.js` tables at boot (like shops' lift) | EXISTS |
| underworld | heat | heat per job; Velvel washes hot money (55 %) | `ctx.underworld.addHeat`; a row at Velvel's | EXISTS / ADD a row (no in-flight owner) |
| react | facts (crooked) | a deed with its witnesses | `ctx.react.did(kind, facts, witnesses)` | EXISTS |
| mayor / policy | `ctx.policy.here("patrol")` | — | `ctx.policy` | EXISTS |
| careers' family | turf, fence, crews | tribute owed, tips, the getaway driver | `ctx.careers.family?.turf(town, x, z)` / `.fence(n)` | ASK ci/careers-world |
| careers' cop / DA / judge / reporter | — | NPC cases from her robberies (never another player's) | `rob:job` event (robbery emits; they read it) | ASK ci/careers-world |
| partners | the lookout / driver | the cut through partners' existing fields | `ctx.law.partners.crime({...})` | EXISTS (L4) |
| homes' safes | — | the loud way into a safe | ci/insides hands a hook | ASKED (they'll hand it) |
| secrets | the rings | rob a ring / the ring robs back | `ctx.secrets?.robbable(key)` | ASK ci/secrets (L5) |
| corporate (Nebech Mutual) | — | the robbed shop's claim (and a fraud) | `ctx.corp?.claim(...)` | ASK ci/corporate (L5) |
| shops' lift / chop shop | the keeper's alert | — (kept separate: a lift is a good, a job is the till) | `liftDebug.chance` read-only | EXISTS |
| casino | — | chips bought with hot money | `ctx.casino?.chipsHot` | ADD (no in-flight owner, L5) |
| Shmooze (react chat) | — | the blotter line | `ctx.react.addLine` | EXISTS |
| multiplayer | — | the job seen by players near her: the keeper's shout, her flight (law's chase is already shared) | `ctx.mp.showMine` / the chase | EXISTS |

## 5. Lines held

Cartoon only: nobody shot, stabbed or bleeds; NO GUNS — a stick-up is a NOTE, a bluff or a rolling pin; a keeper swings
a ladle / a dough paddle (a bonk, the game's knock-down rules). No child is a victim or in a crime (the crowd's kids
and the lemonade stand are never marks). Never at a shul, never a charity box, nothing holy a prop / a target / a
hiding place (the pushke on a counter is never the till). Never sexual. Never another real player's wallet. No real
technique (the till "pops" with a made-up knack). Dina's mode: nothing. No pop-ups: what happens is people's lines,
the chase, a row in 📱. Shabbos / Yom Tov: shops are shut, so is the till. Behind `ctx.adult` (it is 18+ content). Overseas the
targets simply aren't built yet — no refusal line, no greyed row (coordinator).

## 6. HAND-OVER — part 1 → part 2 (2026-12-21)

### 6.1 Landing 1 — DONE (live on main)
- **122e0a30** (Smoke ✅): the pizza till (case · sneak · the inspector bluff · the note), pickpocketing, HOT money + Velvel's
  wash row, the crime ladder, 📱 Messages › 🔥 Hot money, court lines, the long-run sim. Commits on the branch before it:
  581d68d0 (Messages row, two-shot), 8433577f (no-child whole-street rule, Velvel 60 %), bccb9292 (rob:job x / z / noticed).
- **2f83eaa9** (Smoke ✅): the coordinator's fixes — a child in the room → SHE refuses ("Not in front of the kid."), the
  kid's family gets served and walks out; the robbed passer-by hushed (no SAY HI); Apple's notes name the till +
  pickpocketing (3,994 / 4,000 after trimming — the note was already 4,211 before); pictures re-shot.
- Tests: `robberyrules` (pure, Node, the sim), `robbery` (played), `robberypics` (pictures only, `ROBBERY_PICS=1`,
  `ROBBERY_PICS_ONLY=pocket`). Close set 77/79 at landing: `alive` red on plain main too (campus rooms); `nightlife` green on re-run.

### 6.1b Landing 2 — DONE (part 2, 2026-12-21)
- 🥖 the bakery's till (a `TILL` row; `lines` overrides) · 🌙 the after-hours drawer (`breakin.js` on `ctx.storefronts.breakIn`)
  · 🚓 caught as a scene (`caught.js`; foot got `ctx.foot.onCaught` — additive, checked in `foot.js`) · 💼 the fat envelope
  (`envelope.js`) · 👛 the dropped-wallet bit (`pocket.js › con`). Sim + checks for all of them (`robberyrules`), played
  `robbery2`, pictures `3d/docs/qa/robbery-l2-*`.
- Left out on purpose: the arcade's cash office (a children's place — a birthday party most hours). Not yet: the makolet +
  the gas kiosk (street tills, no room — a foot-spot variant of the till menu; folded into L3's street jobs).
- `robberyrules`' "no child in a line" was red on main since the coordinator's `notKid` lines: it now exempts exactly her
  refusal.

### 6.1c Landing 3 — DONE (part 2, 2026-12-21)
- 🥖 the bluff (`pocket.js › mug`) · 🧤 the glovebox + 📦 the porch parcel (`street.js`) · 🔓 `homes:forced` heard (quiet record).
  Sim + checks (`robberyrules`), played `robbery3`, pictures `3d/docs/qa/robbery-l3-*`. The bluff is a bad bet even once by
  design (face to face: called in half the time). `rob:job.noticed` now means only "careers' family already told";
  a job's alarm is `rob:job.alarm`.
- Pitfall: town's parked cars are in the TOWN's frame (`plan.js › toWorld`), and the street ✋'s handle is captured in `pos()`
  — call `pos()` and `act()` together in tests. A kid in the crowd near the nearest mark is common: pick marks with
  `ctx.rob.debug.fair`.

### 6.1d Landing 4 — DONE (part 2, 2026-12-21)
- 🐟 the family (`family.js`): the collector on the turf (pay · pay + fence · refuse → noticed; the nephews after
  `FAM.refuseMax`), a member's 📱 rows (the Capo's offer → plan: tip / driver / crew; Aunt Frumie's fence). 👀 the lookout
  through `ctx.partners.lookout()` / `cover()` (part 1's `ctx.law.partners.watching` never existed). index.js seams: `PRE`,
  `ESCAPE`, `PIN`, `RISK_MOD`. Sim: `simulate({ rate, tribute, plan, lookout })`; with everything on her side every repeat
  still loses (`robberyrules`). Played `robbery4`, pictures `3d/docs/qa/robbery-l4-*`.
- Not done (no hook): a friend as the getaway DRIVER — partners has no driver field; the family's driver covers it.
- Pitfall: modules imported at the bottom of index.js run BEFORE its body (hoisted): register on index's arrays at boot.
  The crowd only draws within 30 m of her (`crowdMark` › `TUNE.NEAR`): walk up to a person before `pedNear`.

### 6.2 What was decided for L2–L5 (sketches — numbers live in `data.js` once built)
- **L2 — every other till + people II.** Same `TILL` rows for: the makolet (`shops`' counter is on the street — a street
  till needs a `till.js` variant on a foot spot, not `interior:enter`), Midwood's bakery (`shopsBakery`, same room shape as
  pizza: keeper `server`), the arcade's cash office (`features/arcade`, ask nobody — no in-flight owner; check its room id),
  the gas kiosk (`features/fuel` / town's gas station). Curves: makolet 10…45, bakery 8…40 (peaks morning), arcade office
  20…90 (peaks evening, the night count), kiosk 15…60. **The after-hours break-in** on ci/freedom's
  `ctx.storefronts.breakIn` (live on main, 346f719e): in `onEnter(rt, info)` add a till / back-office drawer (the till is
  the day's take minus what was banked: ~40 % of the curve at closing), `alarm(why)` when she's loud; the no-child rule
  never applies inside a closed shop but check it anyway. **The fat-envelope mark** leaving the bank (heist's bank door,
  `features/heist/bank.js`): ONE a played day by the world's clock (payday, ~2 pm), a BIG job — may pay 2–3 honest hours
  ONCE (coordinator), 300–450 hot, a wanted level that lasts days, the teller saw her. **The dropped-wallet con**: drop a
  "wallet" near a grown-up, they pick it up, she "finds the owner" and asks a finder's fee (3–15); the mark may see through
  it. **Caught as a scene, not a bill** (coordinator): when the cop's hand is on her — run (law's foot chase already),
  bribe (underworld's crooked cop: `ctx.underworld.bustOffer`), talk (react's stances: `ctx.react.talk`), or court.
- **L3 — people II.** The mugging by threat = a BLUFF ("give me the wallet or the rolling pin gets it" — never a weapon
  used, the mark may laugh, run, or bonk back); a car break-in (a parked town car's glovebox — `streets`' parked cars,
  `ctx.streets`); the porch package (crime's porch pirate, `features/crime/porch.js` — read its hooks first). Every one: no
  child within 3.5 m, no shul, a child at home → not that house (her own line).
- **L4 — the family.** `ctx.careers.family` (live on main, 16396060; part 3 owner session_01U7J5HdMdr3LGiUaRVdtWRL):
  `turf(town, x, z)` → owe `tribute(n, …)` (a person comes to collect — the tracksuit + the herring tin), `fence(n)` (70 %,
  80 % a member — better than Velvel's 60 %), `offer()` / `took(kind)` (tips, a getaway driver from rank 2, a crew from
  rank 3), `noticed(...)`; careers already reads `rob:job` (send `noticed: true` when you called it). A friend as lookout /
  driver: partners' existing fields (`ctx.law.partners`, `features/partners/lookout.js` — the lookout's 20 % cut pattern).
  `RISK.lookout` is already in `riskOf` (reads `ctx.law.partners.watching()` — check that name exists, it may not).
- **L5 — the big jobs.** The armoured truck on its round (heist's snatchers / the bank), an ATM (bank's ATM out front),
  the casino cage on count night (`features/casino`, no in-flight owner), **the bank AGAIN (audit row 16, ci/freedom's
  `3d/docs/next/ci-freedom.md`): the vault half-empty after her first heist, a hair-trigger alarm, faster cops, the teller
  knows her face; heist's pay cap stays.** Nebech Mutual pays the robbed shop (ci/corporate — ASK it for the exact
  `ctx.corp` claim / office-safe / payroll shape first), the Shmooze's blotter (`ctx.react.addLine`), secrets' rings
  (`ctx.secrets.rings()` / `holds(key)` / `remember(key, why)` + `secrets:robbed` — live on main, f8d358b9), the robbed
  ring robs back. The record "the election reads" goes through careers' EXISTING record hook (coordinator) — find it in
  ARCHITECTURE › Careers, don't add a new one. Kumquat's store: `ctx.campus` (theirs to hook — ask ci/kumquat).
- **The sim must keep proving:** farming loses (every 2 / 10 min, the same places daily), the long-run average of careful
  play is small; small jobs < one honest hour; big jobs may pay several ONCE, rare by the world's schedule (add them to
  `simulate` as a rare event with their own risk / jail).

### 6.3 How it's built
- `features/robbery/data.js` — every number + line: `SWITCH`, `TILL` (room, keeper, float, curve, refill), `WAYS`
  (share, risk, charge), `RISK`, `HOT` (Velvel 0.6, cap 400), `POCKET` (types, takes, risks, reactions), `STATUS`, `HEAT`,
  `LINES` (incl. `notKid`, `kidLeaves`), `COURT` (4 charges' lines + weights).
- `rules.js` — pure: `tillNow`, `curveAt`, `alertNow` / `alertAfter` (the place remembers, calms per real day), `riskOf`,
  `takeOf`, `pocketTake`, `markable`, `reactOf`, `washed`, `statusOf`, `fineOf`, `simulate` (the long-run sim).
- `index.js` — `ctx.rob`; the switch (`?robbery=`, test pages `&enable=…robbery`), `live()` (SWITCH + `ctx.adult` + US +
  not Dina / tutorial / Shabbos — abroad simply off, no line), `free()`; the ladder (`status()` from underworld heat, law
  warrants, seen jobs 14 days, react crooked); HOT purse (`addHot`, `wash`, seized on `law:booked`); `record(o)` (the one
  place a job writes: place memory, heat, react deed, law warrant when seen, `rob:job`); `copOutside(charges)` (the cop on
  the beat when she steps out — shops' lift pattern); Velvel's row; court lines spliced into law's tables at boot; the 📱 pin.
- `till.js` — `interior:enter` → `current()` → `dress(rt)`: the box-built register (drawer eases in a `hud` hook), ONE hot
  `robTill` → `tillMenu` (rule 13: case · sneak · talk · note · not now); `job()` per way; **caught → put back / run**
  (sneak), called in (talk), always a warrant / the ladle (note); the shot = `rt.useShot = { t, u: { obj: register } }`;
  the keeper's back turned by wrapping his `post`; **the no-child rule inside**: `kidsHere(rt)` (person model key
  /kid/), `familyLeaves` / `familyTick` (kid + nearest grown-up walk to `rt.spots.door`, then hidden + `gone`).
- `pocket.js` — one ambient foot spot (`pocketSpot`), `ctx.homes.pedNear` with `fair(p)` = `markable` + `!kidNear`
  (no kid within 3.5 m via `ctx.homes.near`, top < 1.5) + only from BEHIND; never within 30 m of shul / shtiebel / yeshiva /
  kollel / mikvah (`ctx.town.spot`); felt → `talkcam.beat` two-shot, `hush(8)`, plea (dialog choose) / shout / chase / cop.
- Hooks USED (exist): `ctx.homes.pedNear` (homes/crowd.js `crowdMark` — mine, OK'd by ci/insides: handle say/face/flee/
  stop/hush), `ctx.underworld.velvelRow` (underworld/mechanic.js `ROWS` — mine, OK'd by ci/freedom: his hello / bye stay
  MECH's), `ctx.policy.here("patrol")`, `ctx.law.addWanted` / `warrants`, `ctx.foot.startChase`, `ctx.react.did` / `level`,
  `ctx.underworld.addHeat` / `heat`, `ctx.phone.addPin`, `ctx.talkcam.beat`. READY for L2+ (live on main, not yet used):
  `ctx.storefronts.breakIn`, `ctx.careers.family`, `ctx.secrets.rings`, homes' `homes:forced` event (ci/insides: the loud
  safe — LISTEN, don't add a second forced safe; d = { key, what, kind, how, loud, heard, came, ok, cash, spotted, guest }),
  shops' `lift.js` (`liftDebug.chance`, `S.watch`). STILL TO ASK: ci/corporate (Nebech Mutual claim, office safe, payroll),
  ci/kumquat (`ctx.campus` store), careers' record hook for the election (find, don't ask), partners' lookout read.

### 6.4 Pitfalls hit
- **The bubble ration** (foot/bubbles.js `bubbleOk`): a second line soon after hers is silently `calm-off`. A reaction to
  what she did must be `own: true` — hence the crowd's `sayAt(…, own)` + the handle's `say(…, own = true)`. In rooms, say
  ONE line at a time (`rt.bubble`), or they stack.
- **The pop-up budget's toast** is fine for the take (`H.toast` with a `key`); never a dialog for news.
- **Tests:** `t.until` strings run in the PAGE — use `__lulu3d.ctx…`, not `ctx…` (`${RB}` = `ctx.rob.debug` only works
  inside `t.game`). The crowd is seeded (ci/insides' `RND`): don't wait for a passer-by, walk up to the nearest one
  (`ctx.homes.debug.CR.peds`). The fast clock + `setTimeout` waits drift: pictures wait on the bubble, not on frames.
- **Never pipe the guard** (`guard | tail` hid a red guard once; caught before pushing). After every merge of main:
  `node scripts/guard.js` alone, then `scripts/land.sh`. Hot files: `whatsnew/notes.js`, AGENTS §6, ARCHITECTURE's parity
  table — keep both sides.
- Standing still after a job outside = the cop catches her in ~1 s (fine, it's the gamble; pictures snap at ~24 frames).

## 7. HAND-OVER — part 2 → part 3 (2026-12-21): L2–L4 landed, L5 is next

### 7.1 Where things are
- L2 (§6.1b), L3 (§6.1c), L4 (§6.1d) are on main. Files: `till.js` (pizza + bakery), `pocket.js` (lift · the wallet bit ·
  the bluff — ONE street menu), `breakin.js`, `caught.js`, `envelope.js`, `street.js` (glovebox, parcels, homes' safe heard),
  `family.js`. Tests: `robberyrules` (pure sim, every way × caught policy × the family's stack), `robbery` (L1), `robbery2`
  (L2), `robbery3` (L3), `robbery4` (L4); pictures with `ROBBERY_PICS=1` → `3d/docs/qa/robbery-l2..l4-*`.
- Seams in index.js for anyone: `PRE` (change a job before it's written), `ESCAPE` (no cop on the beat), `PIN` (a 📱 row with a
  button), `RISK_MOD`; `record({ quiet })` (another feature did the world's part); `rob:job { …, noticed (careers' family
  told), alarm }`, `rob:caught { pick, charges }`, `rob:family { what }`, `rob:escape { how }`.
- Added in other features (additive, checked in their tests): foot `ctx.foot.onCaught(fn)` + the cop's `chase.held / holdT`
  (`foot.js`).

### 7.2 L5 — the big jobs (the sketches of §6.2 still hold; the order I'd take)
1. **The ATM** out front of the bank (heist's `bank` spot): a street ✋ like the envelope's; "the ATM's service hatch" (made-up
   tool: a "maintenance key" bought from the Fixer — underworld's shop row, never a real technique); a big take ONCE a
   played day, the camera above it = a warrant always (cameras' `ctx.cameras` if it has a hook — check ARCHITECTURE ›
   Cameras), the alarm → the cop. Sim: like `envelope` (world clock once a day).
2. **The armoured truck on its round** (heist's snatchers / `features/heist` — read its ARCHITECTURE section; the truck could be
   a `streets` / town car stopped at the bank at a fixed hour): the guard's back turned (sneak) or a note (stick-up) — the
   biggest street job, rarer (once a played week?), faster cops.
3. **The bank AGAIN** (audit row 16, `3d/docs/next/ci-freedom.md`): after her first heist the vault is half-empty, a
   hair-trigger alarm, faster cops, the teller knows her face; heist's pay cap stays — this is heist's file: add a small
   guarded read (`ctx.heist.cooldownLeft`, `job` history) rather than editing its flow; ask nobody (heist's session is done).
4. **The casino cage** on count night (`features/casino`, the top job): behind `ctx.adult` already; the cage = a till row with
   its own room? (check casino's room ids) — risk highest, take capped under 3 honest hours, once a played week.
5. **Nebech Mutual** pays the robbed shop (ci/corporate — `ctx.corp`: find its claim hook in ARCHITECTURE › Corporate before
   asking; asking wakes a finished session) — and the insurance fraud (her own shop "robbed").
6. **The Shmooze's blotter** — careers' newsboard (`careers/newsboard.js`) or `ctx.react.addLine`: a line about last night's
   jobs ("a till on Avenue J, a note that said PLEASE") — read `rob:job`.
7. **NPC cases** for the player cop / DA / judge / reporter roles: careers reads `rob:job` already; find careers' record hook
   ("the record the election reads") in ARCHITECTURE › Careers — don't add a new one.
8. **Secrets' rings** robbed and robbing back (`ctx.secrets.rings() / holds(key) / remember(key, why)`, `secrets:robbed`).
- Still open from L2: the makolet + the gas kiosk (street tills — a foot-spot variant of `tillMenu`), a friend as the getaway
  driver (partners has no driver field).

### 7.3 Decisions to bring to the coordinator
- The arcade's cash office is left out (a children's place) — recommend keeping it out.
- The bluff is a bad bet even once (called in half the time) — recommend keeping it that way (it's a scene, not income).
- The family's fence beats Velvel (70 / 80 vs 60) but costs the Don's share on his block and the nephews when refused.
- **Golden rule 14 › No hard limits either (the owner, 2026-12-21)** — part 3, audit these when you touch them: the envelope
  "once a played day" and the drawer "once a shop a day" are the world's (payday; the owner banked the day) — keep, but say it in
  the world's words; the glovebox "once a car a visit" (searched) and a parcel per door per day (delivered) likewise.
  `HOT.cap` 400 (L1, "too much to carry") IS a counter: turn it into weight/risk (a fat purse is noticed — the risk grows with
  `S.hot`, Velvel pays less for a big load) and prove it in `robberyrules`. `FAM.refuseMax` is the family's patience (keep).

## 8. Part 3 (2026-12-21): L5 — the big jobs

### 8.1 L5a — DONE: the money truck, the ATM, the makolet's till, no cap
- 🚚 `truck.js`: SCHLEPPER ARMORED on its round (`rules.js › roundDay` — 2 weekdays a week a town, seeded by the town + the
  week), in the world clock's morning, at the nearest free stretch of PARKING LANE by the bank (`kerbBy`: town's
  `curbSpot` skips no-parking zones, and Midwood's bank kerb is one — 57 m away; the cleared lane is empty, so the truck
  stops there). The guard walks sacks in (`TRUCK.load / walk / inside / trips`). Sneak while he's inside / a note to his
  face. Hit → `S.truckHit[town][day]` (that day's ATM is never filled) + `bank@town` remembers → the next round: a SECOND
  guard (a person in the way, not a counter).
- 🏧 `atm.js`: a second ✋ at the side of useit's ATM (its model point mirrored, not imported). `atmNow` = the last round's
  fill, drained by the hours; robbed → empty until the next round. The tool is made up (Velvel's "service key", clean coins,
  snaps after one go) or pry it (the dye pack: half pink). The camera = a warrant always; the alarm → `copOutside(…, { fast })`.
- 🛒 `streettill.js`: the makolet's till beside shops' keeper (found by name `ShopKeeper_makolet`, so shops' file is
  untouched); `TILL.makolet` + the room till's ways on the street dialog (`kit.js › choose`, `RB.force.menu` answers it —
  an array answers several in a row).
- 🔥 golden rule 14 › No hard limits: `HOT.cap` (400) is GONE — `RISK.heavy` (+0.02 per 100 hot) and `HOT.load / taper`
  (a load over 200 washes at 0.7 × the rate). The other "once a day"s are the world's (payday, the owner banked it, the
  round day) and say so.
- Sim (`robberyrules`): the ATM once EV ≈ +80 (best 160 clean), the truck once ≈ +50 (best ~195); every round day for 60
  rounds: ATM ≈ −6,000, truck ≈ −12,000; with everything on her side still below zero. The gas kiosk is NOT done (no clerk
  at the pumps — nobody to rob without inventing a person; left out).
- Pitfall: modules imported at the bottom of index.js run before its body — new `S` fields are made at boot (`atm.js ›
  ensure`).

### 8.2 L5b — DONE: the casino cage, Nebech Mutual, the bank again
- 🎰 `cage.js`: count night (`countNight` — one Mon–Thu night a week, seeded by the week), the cage fat 380–540 then, the
  change (50–90) otherwise; sneak · the audit bluff · Feivel (a family MEMBER only, 30 % cut). A miss: SECURITY walks her out
  with nothing (the sim matches: wrong = no take for the truck + the cage). The casino forgets slowly (`CAGE.forget`).
  🎰 chips at the window: 0.85 × the house's eye (30 % + 5 % a rung → seized + MONEY LAUNDERING): about Velvel's on average.
- ☂️ `links.js`: Nebech's books pay every robbed shop's claim (`ctx.corp.effect` — corporate's own call, its books + the NEBECH
  price follow). The fraud in her own player shop: a cheque 40–90 CLEAN, or INSURANCE FRAUD (a warrant, no chase); the
  adjuster remembers (`claimRisk`: +0.25 a claim, fading over 45 days) — every day / every week loses in the sim.
- 🏦 the bank again: `heist:job` escaped (+0.5) / busted (+0.3) → `bank@<town>` (the ATM, the envelope, the truck's guards).
- Sim change: an arrest's jail time scales with the charge's weight (`jailOf`: weight / 2 × 40) — a casino cage sits longer
  than a wallet. Every earlier check still passes.

### 8.3 L5c — DONE: the blotter, the cases, the rings
- 📰 `news.js`: react world rows `robBlotter` (the pizza man) + `robBlotterDesk` (the desk, status ≥ 3), `S.news` = her latest
  big or seen job for 2 real days. Careers' newsboard has no hook for other headlines — not touched (its own stories).
- 👮 careers' cop: `robTill` (from Probie) + `robTruck` (Detective) pushed into `ROLES.cop.calls` at boot; `ask` is a getter.
  Careers' "record the election reads": not found as a hook — the ladder already feeds `react` / law's warrants, which the
  election reads through them (no new hook added).
- 🔦 `rings.js`: `secrets:robbed` → a grudge → the cousin (give back × 1.2 from the hot purse first, run 50 %, the bluff 35 %).
  Rings as PARTNERS (a ring as a fence / a crew) left for later: secrets has no hook for it.
- Not done on purpose: the gas kiosk (no clerk), a friend as the getaway driver (partners has no driver field), the arcade.

### 8.4 HAND-OVER — part 3 → whoever is next (2026-12-21)
- L5 is ON MAIN (5a–5c, plan §8.1–8.3); tests green locally: core, platform, whatsnew, robberyrules, robbery, robbery2–4,
  robbery5a, robbery5b, robbery5c; `runlocal --close` 10 / 11 (the 1 red was a kerb change of mine, reverted and re-run green).
- After landing (second commit): a street job hides the prompt line (`body.rb-job #slot-bottom .prompt` — her car's GET BACK
  IN / a parked car's HOTWIRE are written outside foot's spots, so foot's `addQuiet` alone didn't cover them); the ring's
  cousin is framed (faceTo + talkcam beat); `RB.force.linger` holds a finished street job open for pictures.
- Pictures still worth a re-shoot (`ROBBERY_PICS=1 SMOKE3D_ONLY=robbery5a,robbery5c`): `robbery-l5a-truck-side` was taken a
  beat after the job (linger is 10 s now — re-shoot); `robbery-l5c-ring-*` — the cousin stands behind a street tree on Ocean
  Pkwy: walk her to a clear sidewalk first (the test puts her where the town spawns her). Everything else looked right: no
  child in any frame.
- Open for the coordinator: stocks' `rob:job` listener compares `e.place === "pizza"` but places are `<place>@<town>` —
  ci/stocks' one-line fix (`/^pizza@/`). Not done here (their folder).
- Not built (no hook / on purpose): the gas kiosk (no clerk), a friend as getaway driver (partners has no driver field), rings
  as partners (secrets has no hook), Gelt Street's truck route (a seam: a `TRUCK`-like row + its own `roundDay`), the arcade.
