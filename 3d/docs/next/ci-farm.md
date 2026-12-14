# ci/farm — 🐐 Kugel Acres: the farm and its animals (the owner, 2026-12-11)

> "let's work on adding a pet store and system in place. Must be viewable for all players. Must be integrated nicely.
> Maybe even combine the farmer system that another agent was working on but paused."

One of three branches (`ci/pets` = the pet system + the animal kit · `ci/petstore` = the store in the towns · `ci/farm` =
this). `features/farm/` → `ctx.farm`. **The switch:** `features/farm/data.js › SWITCH.on`; `?farm=1` forces it on for a
page, `?farm=0` off; a test page only with `&enable=…farm…`.

**THE iPHONE-APP BRAKE:** `SWITCH.app` (false). While it is false the farm does not exist inside the iPhone app at all —
no pull-off, no road sign, no Map pin, no pen, no What's New note — whatever `on` or a query says (`switch.js › farmSwitch`,
checked in test `farm`). The app updates over the air while Apple reviews it, so the farm goes ON for the WEB only;
flipping `app` is the owner's call.

## For the owner — what it is, in plain words

- **Where:** a kilometre up the highway from Midwood's on-ramp, on the right. You see the windmill and the silo from the
  road, then a hand-painted board: KUGEL ACRES — petting zoo · fresh eggs · free opinions. Pull into the gravel lot.
- **The place:** a red barn you walk straight into (stalls with each animal's name on a plate, a hayloft, light falling
  through the windows, lanterns at night), Farmer Yankel's stand under a striped awning, a pond with a little dock,
  fenced yards, an orchard, beehives, a scarecrow, an old blue tractor, a hay wagon. It is on the 📱 Map.
- **The animals (31, each with a name):** Big Shprintza the cow, Feivel the donkey, the goats Kneidel, Latke and little
  Tzimmes (they climb the rocks and the cable spool), four sheep, five hens and Mr. Kukuriku the rooster with three chicks
  behind their mother, three ducks on the pond, Mrs. Ganz the goose who runs the pond, and Ketzele the barn cat on the
  fence. They wander, graze, peck, climb and sleep. At night they walk to the barn and sleep in their stalls; in the
  morning they walk back out. In the rain the hens and the cat go in.
- **What you do there:** ✋ pet anybody (each answers in its own voice, hearts float up). A handful of feed is 1 coin from
  the red dispenser by the gate: they all come to you. Take the brush off its hook and brush the cow. Run through the
  hens and they scatter. Stand still next to a goat and it starts eating your sleeve. If your own dog is with you, the
  sheep bunch up and the goose tells the dog off.
- **Your own animals:** Yankel sells a chick for 40 coins or a goat kid for 150 (the pet store can sell chicks too). They
  live in the pen behind the barn with YOUR NAME on the gate. They grow up over real days (a chick is a hen after 3
  days, a kid a goat after 5). A hen lays one egg a real day: pick the eggs up from the nest and Yankel buys them — 4
  coins each, **never more than 20 coins in one real day, whatever you do**. Nothing needs doing on Shabbos / Yom Tov
  (Yankel is home, the stand is shut, the eggs wait), and nothing is ever lost for staying away.
- **Farmer Yankel:** an old man with an opinion about everything — the hour, the rain, the season, your pet, how long
  it's been since you came by. He says them; nothing pops up. Ask him about the kitten that keeps following you and he
  gives it to you for free (once the pet system is on).
- **Other players:** everybody sees the same animals in the same places at the same moment. Players at the farm see each
  other pet and feed; your pen's animals and your name on the gate show to whoever is there with you.
- **No animal is ever hurt, sold, eaten or lost.**

## Status

| part | state |
|---|---|
| The place (one code-built model, colliders, the Map pin, day / night / rain) | ✅ built |
| The herd on the shared clock (31 animals on the animal kit, the barn at night) | ✅ built |
| The petting zoo (pet · 1-coin feed · the brush · scatter · nibble · the dog + the goose) | ✅ built |
| Her pen (chick / kid, real days, eggs, the stand, the hard daily cap, Shabbos) | ✅ built · pure rules + test `farmrules` |
| Farmer Yankel (his stand menu, his opinions, the free kitten through `ctx.pets.adopt`) | ✅ built |
| Every player sees it (the world clock + one small event; test `farmmp`) | ✅ built |
| The farmer CAREER (crops, ranks, shifts, the tractor ride, the Sunday market) | ❌ NOT this branch: `ci/careers` §6.10 — the hooks below are ready |
| Switched ON for players | ✅ the WEB, 2026-12-11 (`?farm=0` off for a page) · ❌ the iPhone app (the brake `SWITCH.app`: the owner's call) |

## Where it stands, and why not where the careers plan said

`ci/careers` §6.10 put the farm "between Lakewood and the rest area" (lap metres 12.4–14 km). **That stretch is the
Story's COAST on the first lap** (`features/journey/env.js`: lap metres 11.3–20.3 km have the beach + the sea 32 m off
the right shoulder; the laps after it are dusk / desert). A farm there stood in the sea — the first picture taken showed
it. It was moved to **lap metre 4,650** (`data.js › LAP_M`): a kilometre past Midwood's on-ramp, in the green "fall"
farmland with highwaylook's fields round it, dry on every lap, the first thing a player sees leaving home. The claim is
in AGENTS.md › Town lots (s 4,580 … 4,720, right side, d 8.8 … 100).

## The hand-off to the farmer career (`ci/careers` §6.10)

The place exists; the career plugs in — it does not rebuild anything. Everything is in the farm's own metres
(model-local: +x along the road, +z toward the road; `ctx.farm.at()` gives the live copy's `toWorld(x, z)` /
`toLocal(x, z)`).

```js
ctx.farm.on                      // the switch (and not Dina's mode)
ctx.farm.at(max = 170)           // the copy she's near: { s, x, z, rot, toWorld(x, z), toLocal(x, z) } | null
ctx.farm.inside(x, z)            // is this world point on the farm's grounds?
ctx.farm.plots()                 // the 12 plots: [{ i, x0, x1, z0, z1, x, z, world() }] — 6 × 2 tilled beds, fenced
                                 //   (data.js › PLOTS, the yard YARDS.plots; its gate faces the back lane)
ctx.farm.stand                   // Yankel's stand: { x, z, counter: { x0, x1, z } }
ctx.farm.sold()                  // coins the stand has paid her TODAY (her real day) → count it in careers' 500-a-day cap
ctx.farm.sell()                  // sell her egg basket → { eggs, coins, why } (the farm's own hard cap: PEN.dayCap = 20)
ctx.farm.pen()                   // { max, left, basket, eggs, today, cap, animals: [{ kind, name, grown, daysLeft, from }] }
```

- **The plots are empty on purpose**: 12 raised beds with furrows and a blank row stake each, behind a fence with an
  open gate, a scarecrow in the middle, a board ("THE PLOTS — resting this season. like me. — Yankel"). Draw crops ON
  them from your own feature: a child of the place's model (`ctx.farm.debug.F.spots[i].obj`, or better `chunk.add` at
  `plots()[i].world()`); the beds' top is at y 0.25. Replace the board's words when the career opens (it is one rectangle
  of the sign atlas: `build.js › AT.plots`).
- **Selling crops**: add your business to Yankel's menu rather than a second person — `live.js › talk()` builds the menu
  from what is on offer (golden rule 13); the cleanest way is a small registry (`ctx.farm.addStandOffer({ label(), act() })`)
  — not built yet because nothing needs it; add it there when the career lands. Whatever the stand pays for crops must
  go through one counter with the eggs: add to `rules.js › sell` / `soldToday` (or wrap them) so `ctx.farm.sold()` stays
  the one number.
- **The tractor**: an old blue tractor stands by the barn as scenery (`build.js › tractor`, at model-local (−12.6, 2.6)).
  When the ride exists, hide the static one (give it its own mesh) or park the real one elsewhere.
- **Leasing plots / ranks / the Sunday market**: nothing here; the save namespace `farm` (3D save) holds only her pen.

## For `ci/petstore`

```js
ctx.farm.canAddChick()           // { ok } | { ok: false, why: "off" | "full" | "kind" }  — grey the button with it
ctx.farm.addChick({ from: "store" })   // the store has taken ITS price; the farm charges nothing → { ok, name } | { ok: false, why }
```
A chick sold in the store is in her pen at Kugel Acres the next time she is there (it grows from the day it was bought).
The clerk can say so: "She's at Kugel Acres, behind the barn. Her name's {name}."

## For `ci/pets`

- The farm's species are data on the kit (`features/farm/species.js › defineFarmSpecies(KIT)`: cow, donkey, goat, sheep,
  chicken, rooster, chick, duck, goose), defined at boot only while the farm is on. The barn cat is the kit's `cat`
  (look `tabby`). The farm imports `features/pets/rig.js` directly; nothing in `features/pets/` was edited.
- Yankel's free kitten: `ctx.pets.adopt("cat", { free: true })`, offered only while `ctx.pets.on()`, once (the farm's
  save remembers). If it answers `full` he says so and keeps the kitten.
- Her dog at the farm: `ctx.pets.active()` with `species === "dog"` → the sheep bunch away from her, the goose walks up
  and honks. If the pet's world position becomes public (`ctx.pets.where()`), the goose should walk to the DOG, not to her
  (`live.js › dogAndGoose`).

## How it is built (for the next agent)

| file | what |
|---|---|
| `data.js` | THE SWITCH, the lap metre, the whole layout (yards, barn, pond, plots…), her pen's numbers (`PEN`), the zoo's (`ZOO`) |
| `build.js` + `geo.js` | the place: ONE vertex-coloured mesh + the roof, the unlit inside, the signs (one canvas atlas), the water, the glow, the light shafts, the windmill's fan — 8 draws, ~30 k triangles; colliders + lamps come out of the same build |
| `herd-data.js` | the 23 animals (name, yard, stall, look), how each species lives, what stands in each yard, the walks to the barn |
| `herd.js` | the plan (`planAt(a, T)`: pure, seeded, on the shared clock) + what players near cause + the barn at night / in rain |
| `species.js` + `animals.js` | the farm's species on the animal kit + the adapter (poses → the kit's clips, gaits from ground speed) |
| `live.js` | what's alive near her: herd, Yankel, her pen, effects; the five ✋ spots; the one `farm` event to other players |
| `rules.js` | her pen, pure (grow / lay / collect / sell / the cap / the wire form) — test `farmrules` |
| `lines.js` · `fx.js` | every line anybody says · hearts, feed, an egg into the basket (drawn, pooled) |

Tests: `farmrules` (Node, 300 random weeks against the cap) · `farm` (the place, the herd, every ✋, the pen, Shabbos,
Yankel, the dog; `FARM_SHOTS=1` takes the pictures) · `farmmp` (two players on the local relay).

## The frame budget (measured in software WebGL, 844 × 390, noon, clear; draw calls / triangles)

| where | MEDIUM (phones) | LOW |
|---|---|---|
| the open highway (lap metre 1,450, for comparison) | 180 / 239 k | 175 / 226 k |
| 200 m before the farm (only its model is built; Midwood's exit furniture is on this stretch too) | 263 / 180 k | 190 / 141 k |
| passing at 60 m (the herd is live) | 228 / 190 k | 239 / 185 k |
| parked in the lot | 229 / 181 k | 218 / 159 k |
| on foot in the yard | 173 / 188 k | 197 / 208 k |

Re-measured 2026-12-11 with the herd of 31 (20 drawn on LOW) on the kit after its polish pass: the same within noise as
with 23 — the extra animals are small ones that only draw within 62 m. The herd alone is 57 k triangles on MEDIUM, 29 k on
LOW (all 31 / 20 of them, most not on screen at once).

- The place: 8 draws, ~30 k triangles (one mesh + roof, inside, signs, water, glow, shafts, fan), built with its road chunk.
- The herd: birds are built one detail level down. A
  hen is drawn within 62 m, a goat / sheep / the goose within 96 m, the cow + the donkey within 200 m; an animal casts a
  real shadow only within 42 m of the camera (LOW: the kit's blob, within 30 m). First cut was 285 draws / 255 k passing
  by; the numbers above are after those trims. Nothing of the living farm exists past 230 m.
- One point light (the barn's lanterns) is in the scene for the whole session — the light count never changes mid-run.

## Every player sees it (golden rule 11) — how, and what it costs

| what | way | messages |
|---|---|---|
| the herd (where each animal is, what it's doing, in / out of the barn) | (a) the world clock + a fixed seed; night from the shared sky | 0 |
| her petting / feeding gesture | useit's pose code on the update she already sends | 0 |
| the hens scattering from a running player, on every screen that draws her | each screen, from her drawn position + speed | 0 |
| what she did (a pat / a handful / the brush) so the animal answers on other screens | (c) one `farm` event, at most one per 40 s | ≤ 1.5 a minute while she's actively petting; a 5-minute visit ≈ 4–7 |
| her pen (which animals, her name on the gate) | (c) one `farm` event when she steps onto the grounds + one more for each player who arrives after her (≤ 1 a minute) | 1–3 a visit |

Not done, on purpose: her pen is visible **while she is at the farm**. Showing it to visitors when she is offline needs the
relay to remember it (room notes) — see question 2.

## Questions for the owner (nothing here blocks anything)

1. **The numbers.** A chick 40 coins, a goat kid 150. An egg sells for 4; a full pen of four hens makes 16 coins a real
   day, and the stand never pays more than 20 a day. Feed is 1 coin a handful. Say if any of it should be dearer or
   cheaper, or if the pen should hold more than four.
2. **Your pen when you're not there.** Right now other players see your animals and your name on the gate while you are
   at the farm with them. To have your pen there for visitors even when you're offline, the multiplayer server would have
   to remember it — that is a server change, so it's yours to say yes to. (It works fine without.)
3. **The spot.** The careers plan had the farm near Lakewood; that stretch turned out to be the seaside on the first lap,
   so it stands a kilometre past Midwood instead — the first thing you see leaving home. If you'd rather it be far from
   home (a destination), 6.3 km and 10.2 km are free and green too.
4. **Names.** Big Shprintza, Feivel, Kneidel, Latke, Tzimmes, Shayna, Pupik, Zissel, Bubbeleh, Lokshen, Babka, Rugelach,
   Farfel, Mandel, Mr. Kukuriku, Motke, Zlata, Pinky, Mrs. Ganz, Ketzele. Your own animals get a picked name too (Pepper,
   Dotty, Bamba, Noodle… / Shmendrik, Bissel, Nudnik, Kvetch). Send any you want added or changed.
5. **A goat kid gives nothing** (no milk to sell) — it is for love. Say if you want goat's milk at the stand later (it
   would share the same small daily cap).

## 2026-12-13 — her pen is there when she isn't

Visit Kugel Acres and you now see other players' pens — their hens, chicks and goat kids by the names they picked, grown
to their real age — in six little pens beside yours, each with "<username>'s pen" painted on its board, also when those
players are offline. You can watch and pet; nothing there pays or can be taken. A pen nobody has visited for 30 days is
forgotten. The relay part (`server/farmpens.mjs`) is the coordinator's; until it is deployed the game simply shows what it
showed before. Privacy page + the Apple resubmission doc (step C row, notes for review: 3,660 characters) say so.
Pictures: `3d/docs/qa/farm-pens-{row,board,close,west,wide}[-upright].png`, `farm-pens-away.png` (two players: B went
home, A still sees her pen). Checked: `farmrules`, `farm`, `farmmp` (local relay).

**Polish round (same day, the coordinator's review):** an empty pen now reads as free on purpose (grass, the hutch door
shut, a hand-painted "Free pen · waiting for a neighbour" board); a kept pen has pecked earth, straw by the hutch and
feed in the tray; the animals keep to the front by the rail and come over when she walks up; at a neighbour's rail the
camera eases in (her on the left, the pen and its board to her right; from higher and further on an upright phone).
Pictures: game camera + HUD `farm-pens-{rail,rail-goat,free,pet}[-upright].png`; free camera `farm-pens-{row,close,free}[-upright].png`,
`farm-pens-{board,west,wide}.png`.

## Left / ideas (not promised)

- Animal voices are short lines in a bubble + the kit's motion; real moo / baa / cluck SOUNDS would be the next polish.
- The hayloft is scenery (no way up); a ladder she climbs + a jump into the hay would be a nice toy.
- A seasonal dress (pumpkins in the fall are there; a snow cap, a Chanukah light on the barn) through `ctx.seasons`.
- The farmer career (`ci/careers` §6.10) on the hooks above.
