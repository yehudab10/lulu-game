# ci/purpose — places and things worth going for

**APPROVED 2026-12-07** — the owner: "Yes, all of them" (every recommendation in the decisions below, in bold). Building
stage 1 → 2 → 3 → 4, each behind its own switch in `features/purpose/data.js`.

> The owner, 2026-12-07: "add more usefulness to an in game mechanic? for example a player doesn't have much reason to say
> go shopping at the moment or to fly to israel etc". The same complaint, 2026-12-04 (`RULES.md`): "Some places also lack
> reason for a player to do things. Such as visiting a bar or the airport or maybe even the new hotel… My friend wants to
> know why he'd ever buy a house or get a room in a hotel and besides for bragging rights idk either."

## Plan (≤ 15 lines)
1. The finding: two earlier rounds (`ci/perks`, `ci/places2`) answered "why go there" with the SAME five small boosts
   (Fed · Rested · Coffee · Charm · Low profile), now handed out by 16 features. They fix problems a player barely has
   (a lost heart costs seconds; there are 8+ ways to shake the cops), and NOTHING in her day asks for a particular place.
   More boosts would be more of the same. What's missing is NEEDS (someone wants a thing from a place, for a reason she
   cares about) and CAPABILITIES (what she owns changes what she can DO, not a 5 % number), with ONE thing per place that
   nobody else has.
2. Stage 1 — **What she owns does something**: outfits (dress codes at a few fancy doors, a disguise when wanted, how
   each town reacts to her look), cars (the trunk + the seats matter), her home (a kitchen that cooks the best food in
   the game from groceries; a garage where a hot car + outfit swap cools a chase; the place friends + family come).
3. Stage 2 — **People need things**: Ima's list knows the week (Thursday's big shop, Friday's bakery run), a SIMCHA a
   real week at the Avenue M Ballroom (dress for it, bring a gift, drive Bubbe), react situations + Sol's gossip that
   point at shops, the market and Israel.
4. Stage 3 — **Israel gives what home can't**: a suitcase (business class carries more), goods sold ONLY there, asks
   from home for them, imports on her own shop's shelf, a little paid work there (capped), the sem year + a reference.
5. Stage 4 (owner's call, decision 8) — **Her shidduch résumé**: one story spine that reads stages 1–3.
6. Glue in ONE new feature `features/purpose/` (data tables + the calls), everything else through the owners' public
   `ctx.*` APIs + small labelled hooks. One switch per stage; nothing pays repeatable coins.

## The audit — the honest reason to go there TODAY

Read from the code on `main` @ b7f9273c (files named). "Boost" = a timed `ctx.perks` effect (`perks/data.js › BOOSTS`):
😴 Rested = the next CAR crash costs no heart · 🍽️ Fed = up to 2 hearts back · ☕ Coffee = 15 % faster on foot for 8 min ·
😎 Charm = 10 % off (≤ 150) · 🕶️ Low profile = cops notice slower. A lost heart is cheap (roadmap 3: back on her feet in
seconds), so the boosts that heal are rarely felt.

| place / mechanic | the honest reason to go today | what's missing |
|---|---|---|
| **Small shops** (makolet, van, pizza, bakery — `shops/`, kit `shops/kit.js`) | the makolet + van sell the items that WORK (pepper spray, the bubble shield, fireworks, the no-questions hoodie); food = the same boosts as everywhere; a punch card + a daily special | food has no job only food can do; nothing asks for a slice or a babka |
| **Clothes** (Avenue J'adore, Simcha's Classic — `clothes/`) | looks only (+ connect's regulars' price, 15 % ≤ 40). The one outfit with an effect is the van's hoodie | no door, person or job ever cares what she wears |
| **Cars** (Refael's lot, Mazelati, Tushla — `shops/lot.js`, `dealers/`) | real: speed + handling on the highway, the Tushla's ⚡ AUTO, status, and (for shop owners only) boxes per car (`playershops/data.js` ~l.90) | seats + trunk do nothing in ordinary play; a 38,000 Mazelati and a 3,000 minivan do the same errands |
| **Homes** (`realestate/`, `perks/home.js`) | rent (1 % of the value per played day, `realestate/data.js › RENT` — a 7,000 rowhouse pays itself back in ~100 played days; most players never notice), "start my days here", decorating; the perks (bed, fridge, 12-slot stash, hide-out, no towing, 5 % locals' price) are ALL available elsewhere cheaper (Ima's bed + dinner free, the rest-area nap free, the hotel stash, 6 other ways to lose the cops) | nothing a home does that nowhere else does; friends + family don't come |
| **TKA Hotel** (`hotel/`, other fleet's) | Rested + breakfast + stash + hide-out + the next run starts there; a day room, the concierge, the valet, room service, plane-spotting → a badge | nothing NEEDS a night by JFK; the perks duplicate a home's |
| **The bar** (Thirsty Scholar, `perks/bar.js`, `buzz/`, react's drinks chain) | real for crime players + 18+: Sol's tips (who has a safe, 8 coins), a round → Charm, darts, drinks → Nerve on foot, Sol's react chain | nothing for a player who doesn't rob houses |
| **The airport** (`airport/`, `abroad/`) | the flight to Israel; JFK taxi runs (a capped job); lay low (90, heat cleared); duty-free espresso + aviators; long-term parking; power's jet | as good as Israel is — see below |
| **Israel: Jerusalem** (`jerusalem/do.js`) | sightseeing + 7 things to do once (Moti's tour, Ruchie's shuk list, shesh-besh, the busker, a café, the tastes passport, postcards); "gifts" = ONE text from Ima / Bubbe / Heshy when she's home (`do.js` l.96) | nothing from Israel matters back home; nothing to come back for after the first visit; a trip costs 1,200+ |
| **Israel: Tel Aviv** (`telaviv/`) | the beach, swimming, scooters, matkot, the night (drinks behind 18+) | flavour only; no need |
| **Israel: the sem** (`sem/`) | a free bed abroad, class → ☕, schnitzel → 🍽️, Mrs. Ganz → 🍽️, curfew comedy | classes don't add up to anything; nothing follows her home |
| **Israel: hotels** (`ilhotel/`) | where her next run abroad starts; Rested; no jet lag | Ruchie's couch + the sem bunk are FREE, so paying 420 at the King Dovid buys a view |
| **The casino + lottery** (`casino/`, `lottery/`, 18+) | gambling itself (a real reason for who wants it); comps → the hotel | fine as it is |
| **The bank** (`bank/`) | real: coins safe from pickpockets, a credit card, LOANS for a car / a home | fine — the loan is the way into stage 1's home + car |
| **Glatt Mahal** (`market/`) | Ima's list item (costs 27–36, pays 25: a sink), the same food boosts, the cart joyride, player shops' stock run | nothing she can only do with groceries |
| **The DMV** (`dmv/`) | only when suspended — a fix-it place | fine: not every place needs a pull |
| **Bowling, urgent care, precinct, permits, rest areas, yeshiva coffee** (`goodfor/`) | one boost or one safety each, once a real day | more of the same boosts |
| **Ima's list** (`day/index.js`) | 25 an item, 60 + a 🌟 100 at dinner; 3 items (an errand, a job, something silly); extra errands via `ctx.day.addItem` | the same handful of errands every day; no week, no occasions |
| **react situations** (`react/situations/*`: block, drinks, law, money, power, social — 36 rows) | stories with choices around the bar, the precinct, money, power | none points at a shop, the market, a home, the hotel or Israel |

What works and should be the model: the **Mazelati's F&I perks** (a thing bought → a capability she uses), the **makolet
items** (bought → used in a chase), **Sol's safe tip** (one place → a door at another), the **bank loan** (one place → a
bigger buy at another), the **casino comp → the hotel** (one place recognises another).

## The plan — make places NEED each other

Three rules for everything below:
- **One thing per place nobody else has.** Each place's 📱 🗺️ Map line (`goodfor/data.js › LINES`) leads with it.
- **Needs come from people**, through the engines that exist: Ima's list (`ctx.day.addItem`), react situations (data
  rows), connect rows, earn's capped jobs, family's household. No new quest system, no new pop-up (calm budget), "Not now"
  always works, nothing nags.
- **Never coins for free** (golden rule 5): a need pays in goods, a door that opens, a lasting favour from a person,
  standing (react / connect / power read it), a scrapbook page — or a job on earn's per-real-day ledger.

### Stage 1 — What she owns does something

**1a. Outfits (clothes).** Every piece gets a STYLE in `clothes/data.js` (`simcha` · `classic` · `japy` · `yeshivish` ·
`luxury` · `sporty` · `plain`) and one helper `ctx.clothes.dressed(code)`.
- DRESS CODES at a few doors only, each the owner's hook WITH a label (rule 13): the casino's high-roller room
  (`luxury`), the TKA plane lounge after dark (`luxury` / `simcha`), the King Dovid's lounge (`classic`+), a simcha (stage
  2). Turned away = one plain line from the doorman + 📍 the nearest shop that sells the look. Never in front of anything
  she NEEDS (a desk, the ER, a flight, court).
- A DISGUISE: changing outfit out of sight (a fitting room, her closet, a hotel room) while wanted and no cop saw her go
  in → the fugitive stretch drops a step (law's `clearHeat` partial — one new law hook, `ctx.law.lookChanged()`). Once
  a chase; never mid-sight.
- THE LOOK, READ BY TOWNS: react's group facts get one input — dressed like the town (yeshivish in Lakewood, japy in
  Midwood) → people greet her warmer, a shopkeeper's line; the wrong look → a raised eyebrow line (never a price, never
  a block). Connect rows for the regulars ("Malky at Avenue J'adore holds the new rack for her").

**1b. Cars (cars, dealers).** The card at every lot says SEATS + TRUNK in plain words, and they do something:
- the TRUNK: stage 2's Thursday shop + stage 3's suitcase from JFK fill it (a coupe = two trips or leave something);
  the playershops boxes table moves to `ctx.cars` (its own `TODO` already says so).
- the SEATS: driving Bubbe + a cousin to a simcha (stage 2), friends riding along (counted for a ride's first).
- a luxury car at the hotel / casino kerb → the valet takes it + a doorman's line (hooks in their kerb code — other
  fleet's folders: ask through `ctx.hotel` / `ctx.casino`, never edit).

**1c. Her home (realestate, perks, decor).**
- THE KITCHEN: ✋ Cook at her own stove (not Ima's — Ima cooks there): groceries from Glatt Mahal (+ stage 3's Israeli
  spices) → 🍲 **Home cooked**, a NEW boost only a home makes and the strongest food in the game (Fed + one hit forgiven
  on foot OR in the car, a real 3 h); friends in the house when it's served get it too. A recipe card on the fridge
  says what each dish needs. Groceries are bought (a sink), never sold back.
- THE GARAGE / DRIVEWAY: a car parked at her own home is never towed or stolen (exists for towing) and a WANTED car
  swapped there for another of hers + an outfit change → the chase cools (1a's hook; one per chase).
- WHERE PEOPLE COME: 👯 "Come to my place" already brings friends to her door (`realestate/visit.js`) — now there's a
  reason to say yes (the meal, her stash to share a thing from, the garage); family visits on household time (Fayge + Chani drop in, Bubbe on a Sunday) through `ctx.homes` /
  `ctx.family` — a house with people in it.
- The realtor's line + the 📱 Map line say it in five words: "your kitchen · your garage · your people · rent".

Touches: `clothes/data.js` + `index.js` (styles, `dressed`), `law/` (one hook), `react/` (one input, a few lines),
`connect/data.js` (rows), `cars/` (seats + trunk), `perks/data.js` (Home cooked) + `perks/home.js` (the stove),
`realestate/` (the line + the visit), `goodfor/data.js` (lines), `features/purpose/` (the glue + data).
Hooks only in `hotel/`, `casino/`, `airport/`.

### Stage 2 — People need things

**2a. The week (day).** Ima's list learns the weekday (US clock; abroad the list is off, as now): Thursday = the big
shop at Glatt Mahal (her own kitchen's groceries + Ima's three things; the trunk matters), Friday = the bakery's order +
flowers before candle-lighting (the shop kit's hours already close for Shabbos), Sunday = Abba's dry cleaning / a gift
for the simcha. The meal itself stays OFF-SCREEN: after Shabbos the family's lines talk about it ("Heshy had three
pieces of your kugel"). Nothing holy is touched or rewarded (decision 4).

**2b. A simcha a real week.** On the shared clock (friends see the same one), one family or town simcha at the Avenue M
Ballroom (family's hall — today Avigail's wedding evenings): a cousin's vort, a bar mitzvah, Fayge's Chani's birthday
at home. Each asks for up to three things, all optional, each worth something at the door: dressed for it (1a), a
gift from a shop in town (the bakery's cake, a Bling-Bay-wrapped thing, a stage-3 import), Bubbe driven there (1b's
seats). There: the dancing, the smorgasbord, family lines that know what she brought, a scrapbook page, a capped
earn first ("first simcha"), standing with the family + the block. Miss it: one line next time, no penalty.

**2c. Situations that point at places (react, data only).** ~8 new rows across the existing chains, each a person with
a reason: Mrs. Birnbaum's daughter is in sem — take her package (→ stage 3); a neighbour's kid needs a lift to the
ballroom (seats); her tenant's leak (her home); Sol wants "the good herring from Glatt Mahal" for the bar's kiddush
club; the Weisses' Thursday shop when their car's in the shop (trunk); Lenny the casino host wants her at the TKA lounge
"dressed like money" (18+, dress code). Sol's 💬 tips gain one kind: "who needs what this week" (points at 2b + 2c).

Touches: `day/index.js` (weekday items through `addItem`), `family/` (the simcha on the hall's evenings), `react/
situations/` (rows), `perks/bar.js` (a tip kind), `market/list.js` (the big shop), `shops/` (gifts), `features/purpose/`.

### Stage 3 — Israel gives what home can't

**3a. The suitcase (abroad).** Her ticket carries a suitcase: economy 4 things, business 8 (a reason for business class),
shown at check-in and in 📱 › "In her suitcase". Arriving home it unpacks into her home's stash (or Ima's). Never more
than the suitcase; nothing duplicated by a reload.
**3b. Only in Israel (jerusalem, telaviv, shops kit).** 6–8 goods sold only there, on the shuk's stalls + Tel Aviv's
kiosks through the shop kit: a parody peanut snack + its chocolate cousin, real halva, za'atar, a sem hoodie (a `plain`
+ `yeshivish` outfit), a Dead-Sea-mud parody, a Hebrew T-shirt, chocolate milk in a bag. Food only, no holy objects.
**3c. Home wants them.** Ima's list sometimes has one ("Bubbe says the Brooklyn halva is a lie"), a simcha's best gift is
one, react rows ask (2c), and her **own shop** (playershops) gets an IMPORTED shelf: households' orders for them, a
better margin INSIDE the existing ≤ 450 a day cap (decision 6). Given to family → a lasting favour, not a text: Ima's
dinner is a full Fed for a week; Bubbe tells the block (standing); Heshy covers for her once (an alibi: one court
charge dropped to a warning, once a real week — law's verdict hook).
**3d. A little paid work there (earn, il-only).** Two capped jobs on earn's ledger: Moti's assistant (after his tour once,
lead a group of American tourists down the same 5 stops, ≤ 2 a real day) and TKA courier boxes (the cousin favour,
paid, ≤ 1 a flight). Together never more than a fraction of a ticket — Israel stays a trip, not a farm (decision 7; **replaced by the owner 2026-12-24: money may be earned there**, `ISRAEL2.md`).
**3e. The sem year.** Classes, chessed visits and curfews kept add up across trips (a 📱 row "Sem: 7 of 20"); at 20: a
graduation morning on the campus (Ima flies in — a line at the kerb), the sem hoodie, and a REFERENCE LETTER: one door at
home opens (a sub shift at Lakewood's Bais Yaakov on earn's shifts board; stage 4's résumé line). The King Dovid gets
its own pull: its concierge books the tourist groups (3d) + the lobby is where stage 4's dates happen.

Touches: `abroad/` (suitcase, unpack), `jerusalem/` + `telaviv/` (goods via the kit), `shops/kit.js` data, `day/`,
`playershops/orders.js` (the shelf), `earn/data.js` (two jobs), `sem/` (the count + graduation), `ilhotel/` (a hook),
`law/` (the alibi hook), `features/purpose/`.

### Stage 4 (decision 8) — Her shidduch résumé
A 📱 row drawn as a résumé that fills itself from stages 1–3: her sem (+ the reference), her chessed (Mrs. Ganz, a
volunteer shift), her family, her look, her car, her home ("owns a rowhouse — with a TENANT"). A shadchan texts now and
then; a date is in a hotel lobby — the TKA's tulip tables or the King Dovid's (the hotel's own affectionate comedy:
two Cokes, long silences, the same three questions, someone's mother two sofas away). What she wears, how she arrives
and what's on the résumé change the lines. Never romance on screen, never an ending that takes play away; a running
joke with a scrapbook. Never in Dina's mode.

## A player's day after (the test of the plan)
She wakes in her own Midwood rowhouse. It's Thursday: Ima's list says the big shop, and cousin Chani's vort is Sunday at
the Avenue M Ballroom. She takes the minivan to Glatt Mahal (the trunk takes the whole list — the Mazelati coupe would
need two trips), cooks at home → 🍲 Home cooked (two friends drop in and eat too). Avenue J'adore for a simcha dress.
At the bar Sol says Mrs. Birnbaum's daughter in sem needs a package, and Bubbe wants "real halva, not the Brooklyn
kind". She books business (8 in the suitcase), sleeps at the TKA the night before and walks out beside the gate,
flies, goes to class (one more toward the sem year), hands over the package, buys halva, za'atar and a sem hoodie,
leads one tourist group for Moti, sleeps on Ruchie's couch to save coins. Home: Bubbe's halva → Bubbe tells the whole
block; the za'atar → her kitchen's best recipe; the spare snacks sell out on her shop's Imported shelf. Sunday she
drives Bubbe to the vort in the dress. That night, wanted after a job, she ducks into her own garage, swaps the car and
the outfit, and the cops roll past.

## Test list (one test file per stage, + the owners' tests kept green)
- `purpose1`: every clothes piece has a style; `dressed()` per code; each dress-code door turns away / lets in, the
  line + the 📍 shop; never at a desk / ER / gate / court; the disguise cools a chase only out of sight, once a chase,
  never with a cop in view; town-look lines fire, never a price change; car seats + trunk on every card; the stove only
  in her own home, Home cooked's numbers, friends in the room get it, groceries consumed exactly once; the garage swap;
  a friend who came over gets the meal; Dina's mode: none of it; party: each player's own; no coins out (wallet diff).
- `purpose2`: the weekday list on each weekday (pinned clock), closed shops on Shabbos never block a Friday item (it
  moves earlier), the meal never on screen; the simcha on two pages at one time = the same simcha; each of its three
  asks optional; missing it = a line, nothing lost; each new react row's conditions + "Not now"; Sol's new tip kind;
  calm budget (no new pop-up), upright + sideways.
- `purpose3`: suitcase sizes by class, full = a plain line, unpack once (reload mid-flight → no duplicate), the goods only
  sold abroad, Ima's import item, the shop's Imported shelf stays inside the 450 cap, family favours (the alibi once a
  real week), the two il jobs capped + never in the US, the sem count across trips + graduation once, region gate
  (`ctx.region`), deported = the suitcase stays at JFK's lost-and-found (one line), Dina's mode: none.
- `purpose4` (if approved): the résumé reads each source; a date's lines change with the outfit / arrival / résumé.
- Each stage: `SMOKE3D_ONLY=core,platform,<the owners' tests>` + the "3D full suite" on the branch with
  `node scripts/affected.js`'s groups; played by hand at 390×844 + sideways + a pad; 2–4 screenshots looked at.

## Risks
- **Chores.** Needs can feel like homework. Every one is optional, comes from a person, pays in something felt, and the
  list's 🙅 Not today / "Not now" cover them. Fewer, better asks over many.
- **Other fleets' folders** (`hotel/`, `casino/`, `airport/`; `phonestore/` + the App Store plan are this laptop's sibling
  sessions): hooks through their `ctx` APIs only; anything needing their code is a request in their AGENTS row.
- **Economy.** Groceries, gifts, outfits and the suitcase are sinks. The only coin sources are earn's capped jobs and the
  player shop's existing cap. A test checks the wallet over a scripted week.
- **Tone.** Shabbos stays off-screen and untouched; no holy object as a good or a gift; the shidduch comedy is warm (the
  hotel's existing rules); Israel without politics or soldiers as props (ISRAEL.md).
- **Law + react are central systems** (golden rule: no bugs). The two law hooks (disguise, alibi) are small, capped, and
  land behind their stage's switch with law's own tests.
- **Signposting.** A player has to KNOW the trunk / the stove / the dress code exist: each is said where the choice is
  made (the car card, the realtor, the doorman, the pin line), never in a tutorial pop-up.
- **Budget.** No new always-on meshes; the simcha uses the ballroom's existing evening scene.

## Decisions for the owner (my recommendation in bold)
1. The idea: **NEEDS + CAPABILITIES + one unique thing per place, instead of more boosts** — or more perks like before.
2. Dress codes: **a doorman can turn her away at 3–4 fancy places + simchas only; everywhere else the look only changes
   what people say** — or soft everywhere (never blocked).
3. A change of clothes (or car, at her garage) cools a chase: **yes, out of sight only, once a chase** — or no.
4. Shabbos: **the Thursday shop + Friday bakery run are gameplay, the meal itself stays off-screen (the family talks
   about it after)** — or a Sunday family dinner instead — or neither.
5. A suitcase, business class carries twice as much: **yes**.
6. Israeli imports on her own shop's shelf, inside the existing ≤ 450 a day cap: **yes**.
7. Two small paid jobs in Israel (Moti's assistant, courier boxes), capped so a trip never pays for itself: **yes**.
8. Stage 4, the shidduch résumé: **yes, as the last stage, Lulu's own (warm comedy, two Cokes, nothing romantic on
   screen)** — or Lulu as the matchmaker for others — or not now.
9. Thin out the old boosts so places feel different: **no removals now; make each place's own thing stronger, look again
   after stage 1** — or prune the duplicates first.
10. How it lands: **ONE new feature `features/purpose/`, a switch per stage, ON with one What's New note each when green
    and looked at** — stage order 1 → 2 → 3 (→ 4).

## Hooks for the sibling sessions (no work for them now)
- Phone store (`ci/phonestore`): the suitcase / the sem count / the résumé are 📱 › 💬 pinned rows (no new app tile —
  the owner wants few apps). A better Kumquat could show the week's needs on its lock screen, if it wants a perk.
- App Store plan (`ci/appstore-ugc`): stage 2's needs are data rows a player's app could read (read-only) — nothing more.

## Stage 1 — as built (`ci/purpose`, switch `SWITCH.s1`)
- 👗 THE LOOK: dressy points + a style per piece; three levels; the clothes card's tag; the look said after a change.
- 🥸 THE DISGUISE: a change of clothes (closet / fitting room), unseen, while the cops know her face → law's
  `changeLook("outfit")`; a fugitive → `clearHeat`. (Clothes shops already turn her away mid-chase, so in practice it's
  for after a chase, while she's still "wanted".)
- 💬 People read it: homes' crowd `HOOKS.sayHi` (a new labelled slot) — words only, ~1 chat in 3, ≥ 40 s apart.
- 🚪 Doors: what's in reach without editing the other fleet's folders is POSITIVE — Sal opens 5 % under the sticker for
  her dressed like money (a connect row). The TKA plane lounge after dark ("guests only") would let a dressed-up
  non-guest in: that's `hotel/index.js › board()` (the other fleet's) — asked in our AGENTS row. Stage 2's simcha has
  the first door that turns her away for her clothes (decision 2).
- 🚗 Seats + trunk on Refael's / Mazelati's / Tushla's cards. 🛒 Groceries at Glatt Mahal (hands = 1 bag a visit, a
  trunk = more) → 🍳 her own stove → 🍲 Home cooked; a friend at her table gets it too.
- DROPPED (on purpose): "the garage swap cools a chase" — her own home is ALREADY a full hide-out (perks/home.js) and
  Paint & Pray already gives a car a new description; a third copy would be the "more of the same" this plan is against.

## With the phone store (roadmap 59, `ci/phonestore`) — agreed 2026-12-07

The owner asked both sessions to work together; each side builds small public reads in its OWN files, guarded with
`ctx.phonestore && …` / `ctx.purpose && …`, so either side can land first.
- **(a) A better phone shows where her needs are** (purpose stage 2): the week's needs (Ima's list, the simcha's gift +
  outfit) are `ctx.day` rows for everyone; from the 7 Pro (`ctx.phonestore.can("needs")`) each open need is a pin on the
  📱 Map (a "needs" layer through `pins/map.js › TOWN_LAYERS` + `MAP_NOTES`, purpose's); the Max's radar glow also lights
  near a place on her list (a ping / extra-glow hook of phonestore's). Phonestore: `can("needs")` + one line on the
  7 Pro's card. No new icon, no pop-up.
- **(b) The Bureau of Beeps makes lying low a need** (phonestore stage 3): real days abroad (`ctx.region === "il"`)
  count as clean days, and a knock morning that finds her home empty (a night at the hotel / another home of hers) doesn't
  advance — so Israel, the hotel and a second house are places to lie low. Purpose's stage-3 lines say so.
- **(c) A change of look fools the van, once** (decision 3): purpose gives `ctx.purpose.lookKey()` + `carKey()`
  and emits `purpose:disguise`; the Bureau stores both when the van spots her and waits one real day when both changed
  out of sight — once a Bureau stage. No outfit effect at the knock.
- Purpose reads (later) `ctx.phonestore.bureau()` / a `phonestore:bureau` event for people's lines about the van.
- **Names, confirmed by both sides:** phonestore gives `ctx.phonestore.can("needs")` (7 Pro up), `glowNear(fn)`
  (fn(x, z) → true lights the 📱 button like a cop ahead), `bureau()` → { step 0–3 }, the event `phonestore:bureau { step }`,
  and a `MAP_NOTES` row may have `bind(el, api)`. Rows above the Map's chips move the first focus back to the chips after a
  render (phonestore/remote.js › bind), and `.btn.lp-mini` inside an `.lp-card` needs its own colours. Purpose gives
  `ctx.purpose.needsOn` (the needs layer is live: s2, not Dina's mode), `lookKey()` and `carKey()`.

## With careers (roadmap 64, `ci/careers`) — agreed 2026-12-07

Careers keeps no standing number of its own (power's rung + react's facts + the look, read live). Every read is guarded
(`ctx.careers && …`, `ctx.purpose && …`).
- The résumé (stage 4) prints one line per role from `ctx.careers.roles()`, in careers' own words (title / where / since).
- Purpose owns `dressed("work")`, off the dressy ladder: uniform pieces (clothes style `"uniform"` + a `role` field) are
  0 dressy points and never spoil an outfit; ON SHIFT (`ctx.careers.onShift()`) in that role's uniform, `look()` gets
  `work: role` and `dressed("work")` is true; off shift a uniform is plain.
- `ctx.purpose.reference()` → true once the sem year's reference letter is hers (stage 3e): one reference in a careers
  application.
- `ctx.careers.nextShift()` → { role, place (a town spot), at, icon } is pinned on the needs layer when it's today, in the
  town she's in.
- A uniform never blocks and never grants: at purpose's doors it counts as everyday clothes; changing into one unseen is
  an ordinary change of clothes for the disguise.
- Later (AGENTS §2b rows 66–68, nobody builds them now): a secretary NPC, ONE shared scandal system (power's `scandal()` +
  react) and a play-coin stock market. Purpose keeps no status number of its own, so it has nothing to dent. The résumé (stage 4)
  reads a scandal and shares live from their owners when they exist: a line, never a second copy.

## Left
- Stage 3 (taken over 2026-12-14; `SWITCH.s3`, landed a sub-step at a time, each ON with pictures in `3d/docs/qa/purpose3-*` + test `purpose3`):
  - 3a THE SUITCASE — DONE 2026-12-14 (a model she wheels, the belt at check-in, Ben Gurion's carousel, open by her bed, unpacked onto her shelf at home, deported = TKA's counter, a 📱 row). Landed together with 3b: a suitcase with nothing to put in it isn't a feature.
  - 3b ONLY IN ISRAEL — DONE 2026-12-14 (seven goods at Tzvika's stall in the shuk + two at Kiosk 172). From the plan's list, NOT built: the sem hoodie + the Hebrew T-shirt (clothes pieces: they come with 3e's graduation), chocolate cousin = Bomba Red.
  - 3c HOME WANTS THEM — part 1 DONE 2026-12-14 (`SWITCH.s3c`): given BY HAND to the people who are really in a room — Ima at home (a week of full-Fed dinners), Bubbe at the week's simcha (she tells the block; it's the simcha's gift) — and Ima's list errand `purposeIsrael`. Bubbe's + Heshy's driveways don't exist on the one-world map, so Bubbe is met at the simcha and Heshy in the hospital's waiting room. Part 2a DONE 2026-12-14: Mrs. Birnbaum's package (react rows `askPackage` / `packageDone` / `packageLate`; the parcel rides OUT in the suitcase → Bracha in the sem dorm). Part 2b, NOT built: Heshy's alibi (once a real week, through a law hook — law is a central system: its own small landing), her own shop's Imported shelf inside the 450 cap (ask the coordinator first if it needs `server/`).
  - 3d WORK THERE — DONE 2026-12-14 (`SWITCH.s3d`): the lost tour on Zion Square (she leads four Americans down Moti's four walkable stops — Jaffa Gate is a tram ride away, left out — and is tipped 28–55 by what she tells them, ≤ 2 a real day) + the courier box pays 40 (one a ticket). Not built: the King Dovid concierge booking the groups; other players don't see the group yet (it is her job's own people).
  - 3e THE SEM YEAR — DONE 2026-12-14 (`SWITCH.s3e`): the star chart by the notice board + the 📱 row (from the sem's own counts), graduation at 20 in the menaheles' office (Ima there, the reference by hand) → `ctx.purpose.reference()` + the framed reference at Ima's. NOT built: the sem hoodie / Hebrew T-shirt (clothes pieces + drawn art), the Bais Yaakov sub shift on earn's board, the King Dovid's lobby (stage 4).
  - Heshy's alibi — DONE 2026-12-14 (law/court.js `EVENT_HOOKS` + a row's `drop: 1`; Heshy in the hospital → her next solo hearing, once per 7 real days). The sem hoodie + the tour T-shirt — DONE (clothes `prize` pieces, put on her when earned).
  - THE IMPORTED SHELF — DONE 2026-12-14 (`imported.js`; test `purpose3shop`; pictures `purpose3-ia…id`): home shelf → tote → her own shop's IMPORTED stand by hand → neighbours buy; cost back = what she paid, profit only through playershops' `orders.bookProfit` (the 450-a-day ledger; full = the packs wait).
  - **STAGE 3 IS DONE (hand-off, 2026-12-14).** Everything in 3a–3e is ON on main. What is left open, for whoever comes next:
    - NOT built, by decision: the Bais Yaakov sub shift, the King Dovid concierge, Jaffa Gate on the tour (the Old City stays out of a joke-telling tour).
    - Picture nits never retaken (no picture run was spent on them alone): the wardrobe corner in `r2-home-line` sideways; the wardrobe behind Bracha in `pb` / `pc` (and those two caught mid-typing upright); sideways `sc` / `sd` crop the menaheles at the right edge and the confetti doesn't read; `te` has a passer-by's hat in a corner; `hb` doesn't show the thing being handed to Heshy; sideways `tb` — the dialog covers Lulu's body; the Imported shots: the shop's open door fills the right edge sideways, the neighbour is seen from behind, upright has an empty lower third.
    - The Imported stand stands at one fixed spot of the shop floor (`IMPORTED.at`); a visiting friend sees a stock demo (one bit), not her real packs; packs bought before 2026-12-14's landing have no recorded price (they sell for the markup only).
    - Reds seen on main during the stage and NOT purpose's (routed to their owners by the coordinator): `alive`, `realestate`, `yeshiva` (tris), `reactrules` (a name clash from careers); CI run 49223265498's other reds were never compared with main.
    - Next for purpose: stage 4 (the résumé — see the sections above).
- Stage 2: DONE — switched ON 2026-12-07 (CI 47977734063 + 47986040333; its What's New note "A simcha every week"). Built in three landings — (A) the week + the needs on the Map: built on `ci/purpose` (test `purpose2`); (B) a simcha a real week: its own room at the Avenue M Ballroom (a family hook in `family/avigail.js`), the first dress-code door, a gift; (C) Sol's tip kind (`perks/bar.js › addTip`). A+B+C built on `ci/purpose` (test `purpose2`). The react rows that point at places (2c) come as their own small landing after the switch-on: they need the react chains' registry + reactrules' reachability, not just data.
- Stage 2c: DONE — switched ON 2026-12-08 (CI 48022904209 + 48024212944; its What's New note "The block asks"). Three errands, as react rows added from `features/purpose/asks.js` (chain `errands`, every end proven reachable in test `purpose2c`): Mrs. Fruchter's shop at Glatt Mahal, Mrs. Birnbaum's babka from the bakery, Ezzy to the cousin's simcha (he's in the room). A yes = a 📱 Map pin; done → they come back; forgotten → they say so, once. From the plan's list, left for later: Mrs. Birnbaum's daughter's sem package (stage 3, with the suitcase); Sol's herring (the bar is 18+ — a row there must be `adult`); Lenny's TKA lounge "dressed like money" (18+, the hotel/casino fleet's room: a hook only); the tenant's leak (realestate's tenants). Each errand comes once per player for now; weekly repeats would need react rows that come back (`once: false`).
- Stage 1: DONE — landed + switched ON 2026-12-07 (test `purpose1`, pictures upright + sideways, the What's New note "Cook at home, dress the part"). Next: stage 2.
- Stages 2 → 3 → 4 after it.
