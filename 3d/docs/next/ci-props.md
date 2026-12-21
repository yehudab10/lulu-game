# ci/props — props that are FOR something (roadmap 75)

Owner, 2026-12-21: *"I want props to be more usable… Idk how inventory works if there even is any… besides for the chicken
which only makes people stare nothing else does anything. Like what purpose does Lulu have for putting a frying pan on her
head in streets? Animations also must be shown for every prop action."*

## Step 1 — the honest audit (played 2026-12-21)

How: a scripted play-through with the test controller in Lakewood (`propaudit`, scratch): sneak into a house, walk out
with the pan, press D-pad ↓ in the street; then every one of the 15 props in four places (nobody near · next to a
neighbour · a cop chasing her at 2 m · from the car), plus the room table. Pictures: `3d/docs/qa/props-audit-*.png`;
raw rows: `3d/docs/qa/props-audit-rows.json`.

### The headline — it works as written, and it does not READ

1. **The lines are hidden.** Every prop reaction goes through the pop-up ration (`foot.say` without `own`), so a line that
   answers what SHE just pressed is dropped whenever anything else spoke lately (pictures 3, 4: the pan goes up, the
   chicken squeaks — no line). The same bug ci/robbery hit. Without the line most uses are a gesture and nothing else.
2. **The world doesn't change.** Of 45 street uses, 0 reached `react` (0 deeds; nobody remembers), 0 made a bystander
   turn. "Everyone turns to look at the rubber chicken" is TEXT — nobody turns. Only three things change the world: a
   BONK on a chasing cop / a porch pirate (he stops), food dropped in front of a cop, a few context rows (pigeons, a leaf
   pile, a car alarm). The owner's "only the chicken makes people stare" is generous: even that is a line.
3. **The verb is chosen for her, and the fallback is pointless.** One button, the first verb that "makes sense": with
   nobody to bonk, the pan / the pillow / the black hat go ON HER HEAD, and seltzer / blower / rolling pin / trophy /
   broom / spray are HELD UP ("Behold."). 26 of 45 street uses were WEAR or SHOW — that is the pan-on-head he saw.
4. **There is no visible inventory.** On a controller nothing on screen says she carries anything (pictures 2, 7): no
   chip, no count, no hint of the button; the thing in hand is small and usually behind her body. On a phone a 🎒 USE + 🔄
   SWAP pair appears, with no word of what USE will do. The bag (3) exists only in code; a 4th pickup silently throws the
   oldest away.
5. **Bugs found:** the water balloon with nobody near plays the CHICKEN (squeak + "drops the chicken"); the rolling pin on
   a cop says "was that a FRYING PAN?"; every food's EAT line is the kugel's ("a whole challah, one fork… a little dry");
   food on a cop is EATEN (when she's hurt EAT comes before DROP, so the "kugel stops the cop" use is unreachable);
   rugelach next to a cop: nothing at all.
6. **Lines crossed:** the black hat is worn as a joke ("Midwood fashion week") — a black hat is worn with respect or not
   at all; the CHALLAH is thrown out of the car window (challah is food and a gift, never a projectile); a hat-rack gag and
   a pepper-in-the-kiddush-cholent gag set in shul.

### The table (WORKS · INVISIBLE = works but the player can't see / learn it · NOTHING · BROKEN · POINTLESS)

| prop | street, nobody | next to a neighbour | cop chasing | from the car | a room / shop | in a house (resident) |
|---|---|---|---|---|---|---|
| 🍳 frying pan | WEAR on head — POINTLESS | WEAR — POINTLESS | BONK, cop stops — WORKS (line often hidden) | "not now" — NOTHING | NOTHING | BONK — WORKS (homes) |
| 🍾 seltzer | SHOW — POINTLESS | SHOW — POINTLESS | SPRITZ, stops — WORKS | NOTHING | NOTHING | WORKS (homes) |
| 🐔 rubber chicken | SQUEAK, "street stares" — INVISIBLE (nobody turns) | same — INVISIBLE | half-stun — WORKS | HORN squeak — WORKS | NOTHING | WORKS (homes) |
| 🛏️ pillow | WEAR — POINTLESS | WEAR — POINTLESS | THWUMP — WORKS | NOTHING | NOTHING | WORKS |
| 🥘 kugel | EAT +1 ❤️ — WORKS | pigeons near: feeds them — WORKS; else EAT | EAT (not DROP) — BROKEN | TOSS — WORKS | NOTHING | WORKS |
| 🍂 leaf blower | SHOW — POINTLESS | pigeons: scatter — WORKS | BLOW — WORKS | NOTHING | NOTHING | WORKS |
| 🎈 water balloon | plays the chicken — BROKEN | BROKEN | SPLOOSH — WORKS | TOSS (a rager: soaked) — WORKS | NOTHING | WORKS |
| 🪵 rolling pin | SHOW — POINTLESS | SHOW — POINTLESS | BONK, wrong line — BROKEN-ish | NOTHING | NOTHING | WORKS (REACT_IN) |
| 🥐 rugelach | EAT — WORKS | GIVE, thank-you line, no memory — INVISIBLE | nothing — BROKEN | to Avigail riding — WORKS | NOTHING | WORKS |
| 🍞 challah | EAT (kugel's line) — BROKEN-ish | GIVE — INVISIBLE | EAT — BROKEN | TOSS — LINE CROSSED | NOTHING | WORKS |
| 💡 lampshade | WEAR — POINTLESS (yeshiva boys stare: the only bystander reaction in the game) | WEAR | WEAR | WEAR at the wheel — a gag | fitting-room mirror — WORKS | WORKS |
| 🏆 trophy | SHOW — POINTLESS | SHOW (GIVE only to its owner) | SHOW | NOTHING | City Hall to Phil — WORKS · East Midwood Lanes takes it back — WORKS | WORKS |
| 🎩 black hat | WEAR as a joke — LINE CROSSED | WEAR | WEAR | WEAR at the wheel — LINE CROSSED | shul hat rack gag — LINE CROSSED | WORKS |
| 🧹 broom | SHOW — POINTLESS (Pesach-prep row only) | SHOW | SWEEP his shoes — WORKS | NOTHING | NOTHING | WORKS |
| 🧴 spray bottle | SHOW — POINTLESS | SHOW (pigeons: scatter) | SPRITZ — WORKS | NOTHING | NOTHING | WORKS |

**Animations today:** every street use plays a gesture on her + a prop motion (`act.js`: swing, spray, eat bite-by-bite,
toss arc, give, wear pop, show, sweep, squeeze) — these are good. MISSING: taking a thing out / putting it away / swapping
(it just pops into her hand), the other person's reach on a GIVE (they only flinch / "thanks"), anyone ELSE reacting
(bystanders never move), the chicken flapping by itself, a fry on a burner (there is no fry), a car use (no animation at
the wheel but the lampshade). Friends see her hand item + worn item (`x.hi`), NOT her gestures with a prop.

**Getting props:** only by walking out of a house holding one (`homes:exit`), a player shop, or the stash at her home /
the bank box. Inside the house the toast says "Use it on someone (✋)" — outside, nothing says it came with her.
**Losing them:** used up (food, balloon, trophy / hat given); a 4th pickup silently drops the oldest; never on arrest,
never in a shop, never at night.

## Recommendation — the inventory (before the big build)

**Keep it, make it small and plain: HAND + 2 POCKETS** (the 3 she has now), and SHOW it:
- **The hand chip** (on foot only, under the coins, no new pop-up): the thing in hand big, the two pockets small beside it,
  and the button + what the press will DO here and now — `↓ 🍳 Fry an egg` · `↓ 🐔 Squeak at Chani` · `↓ 🍳 Put away`. On a
  phone the 🎒 button wears the same emoji + the short verb. Nothing in hand and nothing in pockets → no chip at all.
- **One press = the shown verb.** Hold = put it away into a pocket (empty hand; the chip shows "↓ take out"). Press with an
  empty hand = take the first pocket out. Double press / 🔄 = swap hand ↔ next pocket. Every one of these plays its
  animation (`pocket` / `take` gestures already exist).
- **Rule:** a first press never throws away, eats or gives something she can't get back — when the shown verb would lose
  the thing and it's NOT what the place asks for, the first press only shows it ("press again to eat it") — the chip says so.
- **Full:** a 4th pickup is refused out loud ("hands full — the X stays here"), never a silent loss.
- **Driving:** the hand item rides with her (car uses as today). **Sleeping / a new day:** kept (save). **Arrested:** stolen
  things go into evidence (her own stay). **Into a shop:** the keeper minds what you swing (rolling pin / pan / broom / blower
  — "leave that by the door") and it's put away for the visit. **Long-term:** the stash at her home + the bank box (exist).
- **The context decides the verb** (data, `contexts.js`), WEAR / SHOW are never the fallback in the street: with nothing
  to do here, the press is "put away" (and people say what they think of a girl with a pan, by who they are, if she wears it
  where it doesn't help).

## Plan — landings
1. **What's broken / invisible, fixed + the inventory:** `own` lines; the balloon / rolling-pin / EAT-line / food-on-a-cop /
   rugelach bugs; the black hat + challah lines; the hand chip + hold = put away / press = take out with animations;
   refusing a 4th pickup; bystanders who actually turn (chicken) and remember (react deeds).
2. **Purposes, a handful at a time** (contexts.js rows + effects): the pan fries an egg in a kitchen / bashes a safe / blocks
   the ladle / is a hat only in hail or under pigeons; the broom sweeps a shopkeeper's stoop (he remembers); the trophy gets
   her past a doorman; GIVE the right thing to the right person (their favourite, from their house)…
3. **The animations pass + a test that fails when a verb has no animation.**

## Status + hand-over (2026-12-21)

Landed on ci/props (the coordinator merges to main — a push to main is refused for this session; say "ready: <head>"):
1 the inventory (hand + 2 pockets, the 🎒 chip, put away / take out, a second press for a loss, refused 4th, evidence on
arrest, own lines, the street turns + remembers) · 2 purposes (pan hat only in rain / under pigeons, broom stoop, spray porch
plants, shops mind a swingable thing, her pan opens safes, `holding()` for robbery) · 3 VERB_ACT + the propsanim guard, the arm
at the wheel, the neighbour reaches + thanks, the chicken flaps · 4 fry an egg (oven), a family's favourite gift, pet fetch /
pillow, broom = the cleaner when caught; no counters (WORLD + AGAIN); friends see prop actions (`ha`, mpworld check).
Tests: propsbag, propsuse, propsanim (+ houseitems, itemfx, gadgets, mpworld updated). Close set 78/78 on landings 1–3.

Second look at the table — still thin: 🏆 trophy (owner / Phil / the Lanes only — the doorman idea needs a doorman: react's
bouncer is an 18+ bar, so not there; a building lobby's doorman would be new), 🍂 blower + 🪵 rolling pin + 🍾 seltzer (a few
rows each, mostly chase / pile / pigeons), 💡 lampshade (a costume + people's stares). Next ideas: the rolling pin at a bakery
counter (help the baker: dough), the blower drying her after rain / clearing a stoop's leaves, the trophy to a kid who lost a
game (not a target — a gift), the seltzer at a hot-day stall; a farm use (the spray on her beds — features/farm).
Suggested, not built: the car's trunk / a tote bag as more pockets.

### For part 2 (a fresh session) — start here
1. **First job:** a test for the broom-as-cleaner catch (homes/stage.js `catchFor`: a grown-up who catches her while
   `ctx.houseitems.has("broom")` → the "cleaning" catch — always after dark, else when `V.catchRoll < 0.5`). Sneak into a
   house with a broom at night, let a grown-up see her, check `V.cleaner` + the stat `homesCleaningLady`.
2. **Thin props + four ideas:** 🏆 trophy, 🍂 leaf blower, 🪵 rolling pin, 🍾 seltzer, 💡 lampshade. Ideas: the rolling pin
   helps the baker (dough), the blower dries her off after rain / clears a stoop's leaves, the trophy goes to a kid who
   lost a game (a gift, never a target), the spray bottle waters her farm beds (features/farm).
3. **Audit rows still thin:** trophy — street nobody / neighbour / cop: NOTHING (it only goes back to its owner, to Phil at
   City Hall, or to the Lanes); blower / rolling pin / spray — street with nobody: put away (STOW), so no POINTLESS fallback
   any more, but no use there either; lampshade — WEAR only (a costume: people stare, "again" after a while). Every other
   row of the step-1 table now has a use or an honest "put away".
4. **Pitfalls hit:** (a) the branch started on a STALE BASE (a day-old main) — `git fetch origin main && git merge
   origin/main` before writing any code, and after every landing; whatsnew/notes.js + AGENTS.md §6 conflict every time
   (keep both notes; take main's rows, keep your own row). (b) This session's permission check REFUSES a push to main —
   don't retry or route around it: push your branch and tell the coordinator "ready: <head>"; it lands it. (c) The test
   runner serves the working tree: run `runlocal.js --close` from a `git worktree` so you can keep editing. (d) Timing
   windows on the wire use GAME time (`ctx.time`), not `Date.now()` — slow test screens. (e) Probes near the street
   (pigeons) wander into tests: leave `life` out of a test's `enable=` unless it needs it.

## Part 2 (2026-12-21, a fresh session) — every prop she can pick up is FOR something

Done, in the hand-over's order:
1. **The broom-as-cleaner test** (`propsthin` step 1): sneak in after dark with a broom, a mom spots her → `catchFor` says
   "cleaning", `V.cleaner`, the stat `homesCleaningLady`. (Another resident may still raise the house later — the test checks
   the catcher is won over, not the whole house.)
2. **The thin props** (contexts.js rows, index.js EFFECTS, act.js ROLL / RING / NAP / DRY; WIRE got the 4 new codes at the end):

| prop | new purpose(s) | the world's limit (no counters) |
|---|---|---|
| 💡 lampshade | in a chase: freeze as a lamp — the cop runs past (`CAP.hideStun` 7 s) · Purim: best costume (the street turns) | the same cop learns ("lamps don't wear sneakers") |
| 🍂 leaf blower | clear a family's front walk → a favour · in the rain: blow-dry herself | `WORLD.walk` 4 h a door ("it's CLEAN") |
| 🏆 trophy | HER OWN to a kid (a gift; never a stolen one — probe `kid`) · a stolen one: read the plate → its family | consumed / kept |
| 🪵 rolling pin | the bakery (`shopsBakery`): roll the dough → a rugelach in her bag · the boiler room's bell | `WORLD.bake` 6 h (the dough's resting) |
| 🍾 seltzer | Gelt Street: a cold seltzer for a cart's vendor (one pour of three) | `WORLD.fed` a cart ("I'll float away") |
| 🧹 broom | Gelt Street: sweep round a cart (react, trade) | `WORLD.stoop` a cart |
| 🧴 spray | Kugel Acres' tilled beds (Yankel) | `WORLD.plants` |
| 🎈 water balloon | rinse HER parked car: −0.2 dirt (`ctx.carcare.rinse`) — never a wash | one balloon each (houses' supply) |
| 🛏️ pillow | the jet (`powerJet`): a nap on her own pillow, a heart if hurt | the food cap (`CAP.eat`) |
| 🍳 pan | Shtick & Sons (`wallstBoiler`): ring the sales bell — a sale nobody made | — (a line, a react "wild" deed) |

   Rooms: a POCKET holding what the room is for comes out for it (inRoom); a room with a row for the thing never makes her put it
   away (the bakery's rolling pin, the boiler room's pan).
3. **The four ideas**: all four built (baker's dough · blower walk + dry · trophy to a kid · spray on the farm beds).
4. **The whole table against the owner's sentence** — every prop now has at least one purpose beyond a gag:
   pan (rain / pigeons hat, fry an egg, bash a safe, block the ladle, the bell, bonk) · seltzer (bonk, give, bonfire, a vendor) ·
   chicken (Chani, pet fetch, the horn, a half-stun in a chase) · pillow (alarm, pet, jet, bonk) · kugel / rugelach / challah
   (a family's favourite, eat, a cop can't resist, Avigail, Fayge, pigeons) · blower (walk, dry, pigeons, pile, protest) ·
   balloon (her car, a road-rager, bonk) · rolling pin (bakery, bell, pile, bonk) · lampshade (a lamp in a chase, Purim, the mirror) ·
   trophy (its owner, Phil, the Lanes, a kid, the plate) · broom (stoop, cart, the cleaner, Pesach) · spray (porch plants, farm beds,
   pigeons). **🎩 black hat**: on purpose only one use — it goes back to its owner or the gabbai (a black hat is worn with respect
   or not at all; never a gag) — in the street with nobody near it's put away. That is the honest answer, not a gap.
   Not hooked (on purpose): the Grill — nothing natural there for a house prop that isn't a gag.

Pictures: `3d/docs/qa/props-p2-1-blower-walk-{side,up}.png`, `props-p2-2-lamp-freeze-{side,up}.png` (looked at; a trophy-to-a-kid
shot was dropped — the camera framed a car, not the kid).
Next ideas (not built): the trophy at a building lobby's doorman (needs a doorman); the car's trunk as more pockets.
