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
| 2 | the ANIMAL KIT `rig.js` + `shapes.js` (species as data, blended clips, a budget by graphics level) | ⏳ next |
| 3 | the pet in the world: follows on foot · ✋ pet / fetch / tricks · the car · rooms + waiting at doors · home | ⏳ |
| 4 | every player sees it (`ctx.mp.showMine`, a trick = one event) · test `petsmp` | ⏳ |
| 5 | the 🐾 row in 📱 · the world notices (lines) · pictures in `3d/docs/qa/pets-*.png` | ⏳ |
| 6 | ON: its own small landing + ONE What's New note + FEATURES.md entry + ARCHITECTURE section | ⏳ |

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

### For `ci/petstore`

- Sell with `ctx.pets.species()` (cards: a live animal from the kit, its look's name + fee, the name picker from
  `names(species)`) and `ctx.pets.items()`; pay ONLY through `ctx.pets.adopt` / `ctx.pets.buy` (they go through
  `garage/buy.js › buyExtra`, kinds `"pet"`, `"pet:food"`, `"pet:toy"`, `"pet:wear"`).
- Grey a button with `ctx.pets.canAdopt(species, look)` / `garage/buy.js › canPay(price)`. `why: "full"` = she owns 4.
- An animal on a shelf / in a card: `import { makeAnimal } from "../rig.js"` (landing 2; signature below).
- New prices, names, items, looks: add them in `features/pets/data.js` (one place) — tell this doc in your commit.

### For `ci/farm`

- The kit (landing 2): `import { defineAnimal, makeAnimal, makeHerd } from "../pets/rig.js"`.
  `defineAnimal("cow", { …shape data… })` adds a species (see `shapes.js` for the fields: body, legs, neck, head, ears,
  tail, colours, gaits); `makeAnimal("cow", { look, scale })` → `{ group, set(clip, opts), update(dt, speed), look(x, y, z),
  dispose() }`; `makeHerd(kind, n)` → one merged / instanced low-cost crowd for many standing together.
- Keep farm species in `features/farm/` (your file calls `defineAnimal`); don't edit `pets/shapes.js` for them.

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
3. **Names are picked from a list** (Kugel, Cholent, Shnitzel, Babka, Reb Woof, Mittens Goldberg…) because other players
   see them. Send any names you want added.
