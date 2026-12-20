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
