# ci/pets — 🐾 the pet system (roadmap 65, the owner 2026-12-11)

> "let's work on adding a pet store and system in place. Must be viewable for all players. Must be integrated nicely.
> Maybe even combine the farmer system."

Three branches, one base:

| branch | owns | builds on |
|---|---|---|
| `ci/pets` (this) | `features/pets/` except `store/` → `ctx.pets` + the animal kit `rig.js` | — |
| `ci/petstore` | `features/pets/store/` only: the place, the adopt + supplies flow | `ctx.pets`, `rig.js` |
| `ci/farm` | `features/farm/`: Kugel Acres, farm animals, the petting zoo | `rig.js` (adds its species as data) |

## Status (kept current at every landing)

| step | what | state |
|---|---|---|
| 1 | the STUB: `data.js` · `rules.js` (pure) · `index.js` → `ctx.pets` · test `petsrules` | ✅ landed, switch OFF |
| 2 | the ANIMAL KIT `rig.js` + `clips.js` + `shapes.js` (species as data, blended clips, a budget by graphics level) · test `petskit` · pictures `3d/docs/qa/pets-kit-*.png` | ✅ landed |
| 3 | the pet in the world: follows on foot (heel / aloof / hop / shoulder) · ✋ pet / fetch / tricks / feed · the car seat · waits at doors / comes into `COMES` rooms · her room at home | ✅ landed (test `pets`) |
| 4 | every player sees it: `d.pe` on her update (26–34 bytes, 0 extra messages), a trick / pat = one event · ✋ another player's pet · two dogs say hello · test `petsmp` | ✅ landed |
| 5 | the 🐾 row in 📱 (drawn portraits) · the world notices (lines) · pictures `3d/docs/qa/pets-*.png` | ✅ landed |
| 6 | ON for the WEB (2026-12-11, the coordinator's go, together with the pet store): `SWITCH = { on: true, app: false }` + the What's New note "Kvetch & Fetch is open" (`web: true`) | ✅ landed — the iPhone-app brake stays OFF (the owner's call) |

**ON.** The pet system's checklist is met. Its switch only makes `ctx.pets` live — a player still needs a way to GET a
pet, and that is the pet store (`features/pets/store/`, `ci/petstore`). So: **the What's New note belongs to the landing
that opens the store** (one note for "pets", not two) — `ci/petstore`, write it when your switch goes on; if the
coordinator would rather have it here, it is one entry in `features/whatsnew/notes.js`.

**THE iPHONE-APP BRAKE (coordinator, 2026-12-11).** `data.js › SWITCH = { on, app: false }`: inside the iPhone app pets
do not exist — no pet, no 📱 row, nothing on the wire, `adopt` / `buy` answer `off`, and no query can turn them on
(`index.js › isOn()` asks `native/cap.js › isNative()` every time). The app's review notes tell Apple the pet shop is
switched off (store/RESUBMIT_18PLUS.md), and the app takes main over the air — so **flipping `app` is the owner's call**.
`ci/petstore` + `ci/farm`: ask `ctx.pets.on()` (it already includes the brake) before drawing a door, a shelf, a note —
one brake covers all three. Test: `pets` › "THE APP BRAKE".

**The kit's polish pass (the coordinator's list, 2026-12-11) — done, pictures retaken:** (1) the big dog: shorter
sturdier legs with a knee / hock / elbow (`legs.bend`), a deep chest + a waist; (2) the body is ONE smooth loft, not
three overlapping blobs (the "stripes" were their seams); (3) the parrot: a hooked two-part beak with a shine, smaller
eyes in a white ring, a brow, feather steps on the wing, toes; (4) the bandana is turquoise with a white tip, the bow
tie is sized by the head with a gold knot; (5) eating / sniffing keeps the face a face (the nose tips ~35°); (6) the
hamster, the goldfish and the turtle are met close up: bigger in their cage / bowl / tank at home, ✋ "Say hello" at
the console leans the camera in, and each has a drawn close-up in 📱 — `pets-kit-small-close.png`; (7) faces: upper
lids + brows on the dogs (each look its own), the parrot's brow, slit pupils on the cats; a blink is in the sheet.

**The world pictures, round 2 (the coordinator's 10 points, 2026-12-11) — done, the full set retaken upright + sideways
in Midwood in daylight (`scripts/tests3d/petspics.js`; every picture has a check that the animal is IN the frame):**
a pet now keeps a step AHEAD and to the side of her (the camera walks behind her: it was hidden by her legs / off the
bottom of a sideways phone), sits a step ahead turned to face her, and RUNS to catch up when it is far; the cat strolls
to her side instead of staying behind; the parrot is bigger, out on her shoulder, and looks back; in the car the pet
sits against the door with its head over the side, ears flapping from 3 m/s and its mouth open; the ball is big and
red, lands inside the picture, and the dog trots back to her SIDE with it; the bed + the bowl are just inside her
front door (the first thing she sees coming home), the little ones on their console in her room; the cat's bow is a bow
under the chin; the 📱 card has one primary button, quiet rows for what it wears, and a mood word per species.
The dark-green "camera inside a sign" picture was the test walking her into Midwood's welcome sign, not the pet (the pet
has no part in the camera). Still weak, said plainly: `pets-home-little-ones-*` shows the console half behind her, and
`pets-mp-pat.png` is two players at walking-camera distance (the camera is the game's own).

**Round 3 (2026-12-11): cartoon sizes + close company.** `data.js › SIZE` is ONE world scale per species / look
(`ctx.pets.sizeOf(species, look)`): fluffy dog ×1.6, big dog ×1.08, sausage ×1.6, cat ×1.55, rabbit ×2.1, parrot ×1.25
(×1.2 more on her shoulder); hamster / goldfish / turtle ×1 (sized by their cage / bowl / tank). Standing heights in the
world now: big dog ≈ 0.85 m, fluffy ≈ 0.6 m, sausage ≈ 0.5 m, cat ≈ 0.7 m to the tail tip (≈ 0.45 m at the head),
rabbit ≈ 0.5 m with ears, parrot ≈ 0.35 m. **`ci/petstore`: a pen / podium / shelf that shows an animal at its real
size should pass `scale: ctx.pets.sizeOf(sp, look)` to `makeAnimal` (or use `ctx.pets.make(pet)`, which already does)
— your fixtures were sized for ×1.** The ball is `BALL_R` 0.17 m (0.1 m in its mouth); the bed is 0.44 m, the bowl
0.12 m. The cat and the rabbit no longer hang back while she walks (they keep within about a metre, ahead and to the
side; a cat still takes its time when she stands still). A trick is done SIDE-ON to the camera. At home the console
with the little ones stands beside the bed on the right of the front door (the left is where Ima's bubble goes).
The cat / rabbit / parrot pictures are on the open roadway, clear of the median's trees.

**Left / known limits (honest list):**
- A pet in a BORROWED ride (bus, cop car) is not drawn: those models have no seat (it is "in the car"; it reappears on foot).
- In rooms the pet follows and sits; ✋ on it works in the street only (rooms: the bowl at home).
- A house she BOUGHT (`realestateHouse`): the pet corner is placed along the door's wall — checked by code, not by eye
  in every floor plan. The family house (`luluHome`) is placed by hand in her room and looked at.
- No meow in `audio.js`: a cat's voice is the small "squeak" foley for now.
- The rest areas' PET AREA: her dog greets Kugel like any street dog only in towns (the crowd's dogs); the rest-area dog
  is `features/exits`' own actor — a two-line hook there would make them greet (not done: exits is another agent's file).
- `ctx.react` rows (situations about her pet) are not added: lines are the lighter `world.js › notices`.

**The switch:** `features/pets/data.js › SWITCH.on` (false). `?pets=1` forces it on for a page, `?pets=0` off; a test page
only with `&enable=…pets…`. While it is off `ctx.pets.on()` is false, `mine()` is `[]`, `adopt` / `buy` / `give` answer
`{ ok: false, why: "off" }` — so the store and the farm can ship behind it without their own check.

## The API contract — `ctx.pets` (stable; additions only)

```js
ctx.pets.on()                         // the switch (boolean)                — ask before offering anything
ctx.pets.live()                       // … and not Dina's mode
ctx.pets.species()                    // [{ id, name, comes, home, tricks, names: [..], looks: [{ id, key, name, price }] }]
ctx.pets.names(speciesId)             // the PICKED names (no free text: other players see them). index = the choice
ctx.pets.cap()                        // { max: 4, left }
ctx.pets.mine()                       // [{ id, species, look, lookName, name, nameIndex, mood 0–100,
                                      //    feeling: "sulk" | "ok" | "happy", wear: { neck?, body? }, tricks: [..],
                                      //    learning, comes, home, active }]
ctx.pets.active()                     // the one that comes along, or null

ctx.pets.canAdopt(speciesId, look)    // { ok, price } | { ok: false, why: "off" | "unknown" | "full" | "poor", price }
ctx.pets.adopt(speciesId, { name, look, free })
                                      // name = an index into names() (or the name itself; default: first unused)
                                      // pays the look's fee through garage/buy.js (never below 0) unless free: true
                                      // → { ok: true, pet, price } | { ok: false, why: … "name", price }
ctx.pets.setActive(petId | "")        // who comes along ("" = everyone stays home); false for a goldfish
ctx.pets.rename(petId, nameIndex)

ctx.pets.items()                      // the catalogue: [{ id, kind: "food" | "toy" | "wear", name, price, for: [species],
                                      //                   uses?, slot?, shape?, col?, owned, count }]
ctx.pets.buy(itemId, { pet })         // pays the data price, then give()s it → { ok, price } | { ok: false, why: "poor" | "owned" … }
ctx.pets.give(itemId, { pet })        // FREE (a gift): food → her bag (+uses), a toy / a thing to wear → owned;
                                      // with { pet: id } food is fed at once / the thing is put on
ctx.pets.bag()  ·  ctx.pets.owned()   // { foodId: feedings left }  ·  [toy / wear ids]
ctx.pets.feed(petId?, itemId?)        // from the bag (defaults: the active pet, its best food)
ctx.pets.wear(petId?, itemId | "", slot?)   // one thing per slot ("neck", "body"); "" takes it off
ctx.pets.petted(petId?) · played(petId?)    // mood (counted a few times a real day)
ctx.pets.tricks(petId?)               // [{ id, name, anim, knows, learning, reps, need }]
ctx.pets.trick(petId?, trickId)       // does one it knows / practises the one it is learning (learnt over REAL days)
ctx.pets.waitsAt(roomId)              // true = a pet waits at this room's door (shul, court, casino, yeshiva, hospital…)
ctx.pets.toWire(pet) · fromWire(str)  // a pet in ≤ 9 characters for other players
```

Events (`on(name, fn)` from `core/ctx.js`): `pets:adopt { pet }` · `pets:active { pet | null }` (who comes along changed,
or what it wears / its name) · `pets:buy { item, price }` · `pets:give { item, pet }` · `pets:fed { pet, item }` ·
`pets:mood { pet, feeling }` · `pets:trick { pet, trick, learnt }` · `pets:ima { pets }` (Ima fed the sulkers this morning).

## THE ANIMAL KIT — `features/pets/rig.js` (landed; also on `ctx.pets.kit`)

One skinned mesh = ONE draw call per animal (+ a soft ground blob), vertex colours, no model file. Pictures:
`3d/docs/qa/pets-kit-lineup.png`, `pets-kit-sheet.png`, `pets-kit-dressed.png`. Triangles (LOW / MEDIUM / HIGH, from
`ctx.gfx.tier` unless you pass `tier`): a dog 1,340–1,480 / 2,440–2,760 / 4,010–4,490 · a cat ~1,600 / 2,900 / 4,900 ·
a parrot 1,460 / 2,640 / 4,280 · a goldfish 310 / 610 / 950.

```js
import { defineAnimal, makeAnimal, makeHerd, animalDef, clipsOf, bakePose } from "../pets/rig.js";

const a = makeAnimal("dog", { look: "fluffy", wear: { neck: { shape: "bandana", col: "#F2B01E" } }, scale: 1, tier, clip: "idle", shadow: true });
scene.add(a.group);                 // place / turn the group yourself: it faces +Z (heading 0), feet on y = 0
a.update(dt);                       // every frame it is on screen
a.set("sit");                       // cross-fades (0.25 s). { fade, rate, once: true, then: "idle", onEnd, restart }
a.move(speedMetresPerSecond);       // picks idle / walk / trot / run (or hop) and the leg rate so feet don't slide
a.wag(0..1); a.flap(0..1);          // layers: the tail · ears in the wind (a car window)
a.mood(-1..1);                      // sulking (head + tail low) … happy (tail up, mouth open)
a.lookAt(vector3 | null);           // the head follows a world point
a.dress(wear | null);               // { neck: { shape: "collar" | "bandana" | "bowtie", col }, body: { shape: "sweater", col } }
a.bone("head" | "jaw" | "tail1" …); a.tris; a.dispose();
```

Clips — four legs ("quad"): `idle walk trot run hop sit lie sleep eat sniff paw beg roll speak happy fetch wheel hide ride`
· a bird: `idle walk hop peck eat flap perch ride speak happy sleep` · a fish: `swim idle eat happy`
(`clipsOf(id)` lists them; an unknown name falls back to idle. `once` clips return to idle on their own.)

**A crowd:** `makeHerd("dog", [{ x, z, h, pose: "idle" | "eat" | "lie" | …, look, scale }], { tier: "low" })` →
`{ group, update(t), draws, tris, dispose() }`: ONE instanced draw per (look, pose), no skeletons, a breathing bob
(call `update(ctx.time)` — every frame or a few times a second). 12 dogs in 3 poses = 3 draws.

**A new species is data** — `defineAnimal(id, def)` (see `features/pets/shapes.js` for every field, with seven worked
examples): `plan: "quad" | "bird" | "fish"`, proportions in metres, `fur` colours, `ears` / `tail` / `beak`, `gait`,
`looks: { name: overrides }`, and `extra: [{ type: "ell" | "cap" | "ring", bone, mirror, c | a + b, r | ra + rb, col }]`
for anything the plan doesn't have (horns, a comb, an udder, wool puffs — a blob on any bone, mirrored if you say so).
Bones of a quad: `root hips chest neck head jaw earL earR eyes FLu FLl FRu FRl BLu BLl BRu BRl tail1 tail2 tail3`;
a bird: `root body neck head jaw eyes wingL wingR tail legL legR`. Judge yours in the studio test: copy
`scripts/tests3d/petskit.js`'s loop (`KIT_ONLY=<id> … node scripts/smoke3d.js --shots`).

### For `ci/petstore`

- Sell with `ctx.pets.species()` (cards: a live animal from the kit — `makeAnimal(species, { look })`, turning on its
  shelf — its look's name + fee, the name picker from `names(species)`) and `ctx.pets.items()`; pay ONLY through
  `ctx.pets.adopt` / `ctx.pets.buy` (they go through `garage/buy.js › buyExtra`, kinds `"pet"`, `"pet:food"`,
  `"pet:toy"`, `"pet:wear"`).
- Grey a button with `ctx.pets.canAdopt(species, look)` / `garage/buy.js › canPay(price)`. `why: "full"` = she owns 4.
- A dressed preview: `makeAnimal(sp, { look, wear: { neck: item } })` — an item from `ctx.pets.items()` has `shape` + `col`.
- New prices, names, items, looks: add them in `features/pets/data.js` (one place) — say so in your commit.

### For `ci/farm`

- Keep farm species in `features/farm/` (your file calls `defineAnimal`); don't edit `pets/shapes.js` for them.
- Many standing together → `makeHerd`; the few she can ✋ pet up close → `makeAnimal`.

## The plan for the world part (step 3)

- ON FOOT: a dog trots a little ahead and looks back, sits when she stops; a cat follows when it feels like it (it
  lags, then is suddenly there); a parrot rides her shoulder; a rabbit hops behind. ✋ on it: pet · throw the ball (needs
  the toy) · ask a trick. No new HUD: the ✋ prompt she already knows.
- THE CAR: it is simply in the car when she is (the passenger seat; a dog's ears flap with speed). Never left behind.
- ROOMS: comes in where it makes sense; where it doesn't (`data.js › WAITS`) it sits by the door and is there when she
  comes out. Never in Dina's mode.
- HOME: a bed + a bowl by the door of the house her day starts at; the stay-home pets are really there (a goldfish
  bowl, a hamster wheel that spins, a turtle tank). Ima has opinions (lines).
- CARE: food from the bag (bought at the store), ✋ and play raise the mood; days without → it sulks, Ima feeds it (a
  line). Nothing on Shabbos / Yom Tov.
- THE WORLD NOTICES (lines people say; no pop-ups): kids ask to pet it, a neighbour crosses the street for a dog, street
  dogs greet hers, the rest areas' pet area is for her, the parrot repeats what it "heard".
- 📱: one 🐾 row (who's with her, mood as a picture, feed / dress / who comes along).

## Every player sees it (step 4) — the budget

`ctx.mp.showMine("pet", …)`: her pet rides the update she already sends — the wire form (≤ 9 characters) + its place and
what it is doing. **0 extra messages.** A trick / a heart = one small `ctx.mp.event` (a few an hour). Measured numbers go
in ARCHITECTURE › Pets when step 4 lands.

## Questions for the owner (plain English; nothing here blocks the work)

1. **Prices.** A dog is 900–1,200 coins, a cat 700–800, a parrot 1,500, a rabbit 450, a turtle 300, a hamster 150, a
   goldfish 60. A bag of food is 15–45 coins and lasts about a week of real days. Say if that feels cheap or dear.
2. **How many pets.** She can own 4, and one comes along. More?
3. *(Changed 2026-12-13: she TYPES the name now — see "Typed names" below; the list stays as the 🎲 ideas and as what other players see until the server's yes.)* **Names were picked from a list** (Kugel, Cholent, Shnitzel, Babka, Reb Woof, Mittens Goldberg…) because other players
   see them. Send any names you want added.


## Typed names (2026-12-13; the owner: "pet names should be typed by the player")

- **Where:** one name field (`features/pets/namefield.js`) on the store's adopt card and on the pet's card in 📱. A normal text
  field + ONE 🎲 that fills it with the next list name, so a pad / TV player never types. No new card, no pop-up.
- **Rules** (`rules.js › checkName / setName`, pure, test `petsrules`): 1–14 characters, letters / digits / space / ' / -,
  tidied; the username blocklists (`accounts/rules.js › blocked`) at once with the username's polite line; one TYPED change
  a real day (a list name any time).
- **What other players see:** the list name until the relay says yes. The typed text never rides the wire: after the yes
  her pet's wire form only gains `~<pet number>` and each viewer asks the relay with her name ticket
  (`names.js › lookup` → `POST /pets/names`). Offline / an older relay (404) / asleep = no answer: her name waits and is
  offered again (boot, a rename, every 5 minutes; once a session the already-passed names are offered again so a
  reported-away name falls back). A refusal (`why: "text" | "reported"`) → the list name + one calm line.
- **Report:** reporting a player (tap a player / 📱 Nearby) hides her pet's typed name on the reporter's screen at once
  (`accounts:report`), and the relay counts it against her pets' names (3 → dropped, refused for 7 days).
- **Server:** `server/petnames.mjs` — built by the coordinator on the owner's word, carried in this landing, deployed by
  the coordinator.
- **Tests:** `petsrules` (rules), `pets` part `phone` (the card, upright + sideways), `petstore` (the adopt card),
  `petsmp` (two players against the local relay: list name before the yes, typed after, a pet number with no name, a
  report, a server refusal).
- **Limits, plainly:** in a group (party) ride the other players always get the list name (no name ticket on that path
  yet). A player on an old copy of the game does not see a pet whose wire carries the `~` mark until her copy updates.
  Picking a list name after a typed one does not delete the typed row on the relay (nobody can ask for it: the mark is gone).
