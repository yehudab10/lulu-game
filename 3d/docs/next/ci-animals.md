# 🐐 The animals get out — the farm and the pets, part of the whole game (roadmap 89: `ci/animals`)

The owner, 2026-12-22: "maybe send out an agent to figure out how to integrate the farm and animals more with the game."

## What's there, and what's wrong with it (read from the code, 2026-12-22)
Kugel Acres is good and finished: 31 named animals, Yankel, a petting zoo, her own pen, other players' pens, the farmer career, farm-to-table crates (`trade`). The pets are good too: they follow, sit, ride in the car, do tricks.
**But the farm is an island.** No animal ever leaves it; outside the farm only the farmer career, the crates, the pet store and an arcade prize know it exists. A pet comes along everywhere and has almost nothing to DO: a dog barks at a pickpocket (`underworld`), and that's about it.
So: not more farm. **Two-way roads: animals come into the city, the city needs the farm, and an animal at her side changes what she can do.**

## First: the audit (half a day, before building)
Every animal / pet × every place she goes: what happens today when she walks in with a goat, a dog, a parrot? Who says something? Write the table here (honest, like `ci-props.md`), then order the list below by "how often would a player meet this". Change the list if the audit says so.

## THE AUDIT (2026-12-22, read from the code: what really happens today)

**In one line: nobody in any room has ever noticed her animal.** Two people in the whole game speak about a pet (Ima at
home, the pet store's clerk); one thief is scared of a dog. A farm animal can't be anywhere but on the farm.

| where (most met first) | a dog / cat / parrot today | a farm animal today | what it needs |
|---|---|---|---|
| **the street, on foot** | follows; a kid every ~2 min, a neighbour steps aside for a DOG only | can't be there | people who turn, step back, say something; something for it to DO |
| **her car** | sits in the passenger seat, ears flap | can't be there | a goat's head over the door |
| **the one-joke shops, a player's shop, clothes, phones, realty** | comes in, **nobody says a word** | can't | the keeper answers |
| **pizza, bakery, Glatt Mahal** | waits at the door, silently | can't | "No. No. No." and it comes in anyway |
| **strangers' houses** | waits outside | can't | whoever is home answers |
| **court, City Hall, precinct, DMV, bank, hospital** | waits outside, silently: the door just swallows her alone | can't | a person says no, the door is open (rule 14) |
| the bar, casino, arcade, bowling, the Exchange, offices, campus, hotels | waits, silently | can't | one line each, by the kind of place |
| **shul, yeshiva, the school, the seminary** | waits, silently | can't | somebody kindly holds the rope: stays outside, but is ANSWERED |
| the Q (both lines) | **vanishes for the ride** | can't | with `ci/subway` |
| the ER, a cell, prison, a plane | hidden (she was put there, not walking) | can't | leave it |
| thieves | a dog barks him off (`underworld`); the moped snatcher ignores it | can't | the goose; the moped |
| the highway | the pet store's road animals (duck, raccoon, ostrich) are other things | can't | the cow in the lane |
| other players | see her pet everywhere except in her Q car | – | the same way for a goat: `d.pe` |

**What the audit changed in the list:**
1. *Doors first.* A silent door is met every few minutes by everybody with a pet; it is fixed for the dog and the goat in
   the same stroke (one place all rooms go through), so it moves into the first landing.
2. *The goat has to come to HER.* Few players visit the farm on a given day. So the escape and the goat are one thing: a
   loose goat on the avenue trails its rope → ✋ takes the rope → now it is the goat at her side. Yankel lends one too.
3. *The goose, the hen, the sheep* follow the goat one step later, on the same slot (one animal along at a time).
4. *Pets' jobs* (3) before *the city needs the farm* (4): everybody has a pet slot, few have a pen.
5. *Mayor, wedding, Exchange floor*: each gets a real answer, but no scene of its own yet; rarely met.

**The five, in order:** ① the goat at her side + every door and person answers an animal · ② the great escape (the town's
loose herd she drives home, the cow in the highway lane) · ③ the pets do something (nose, mice, gossip) and the goose
guards · ④ the city needs the farm · ⑤ the city's own animals and the pet show. ① + ② are the first landing.

## The ideas (each one must connect at least TWO things that exist)
**1. She can take a farm animal with her.** A goat on a rope, a hen under her arm, the goose who follows on principle: hers from the pen or borrowed from Yankel for the day. It rides in the car (a goat's head out of the window), walks into town, and is ITSELF there:
- **the goat eats paper**: a parking ticket off the windshield, a campaign poster, a stop-work order, the evidence, her own coupon. Useful AND a disaster; the goat doesn't know which. Somebody sees, or doesn't;
- **the goose guards**: her house, shop, vending machine or building site; thieves leave, and so do customers and the mailman; it does not know friend from foe;
- **the hen** sits where she likes (a judge's chair) and lays there; **the sheep** follows anybody carrying a salad; **the cow** stops a street by standing in it.
Every room and person has an answer to an animal: rule 14, a person says no, a door is open anyway. Court, City Hall, the bank, a wedding, the subway, the Gelt Street floor.
**2. They get out by themselves.** Now and then a gate is left open (seeded on the world clock: the same loose goat for everyone). A cow in a highway lane and the traffic behind it; three hens in the pizza shop; a sheep riding the Q to Coney Island. People film it, the Shmooze runs it, whoever brings her home gets Yankel's thanks. Players together herd her
(a real little herding game: they run from where you stand). Somebody can also *let them out*.
**3. The pets get something to do.** Dog: finds what's hidden (`secrets`), follows a thief's trail, knows who's at the door. Cat: the mice in her shop, and she decides who gets in. Parrot: repeats what it heard, in front of the wrong person; a gossip machine, a witness in court. Rabbit, hamster, turtle: smaller and stranger, but each at least one real thing. Learnt over time, shown by what the
animal DOES, not by a menu.
**4. The city needs the farm.** Eggs, cheese and apples from HER animals and beds turn up by name: in her own shop, the bakery, the food cart, Chef Baruch's menu, a neighbour's kitchen; a bad week on the farm is felt at the counter. Goats hired out to cut the lawns of Lakewood (they also eat the roses). A petting corner at a wedding or a school fair. Wool. A farm of her own that grows,
seen by others from the road.
**5. The animals of the city.** Mr. Feigel's pigeons, a cat that lives at the laundromat, a dog that waits at the Q every evening: known by name, with their own small lives; a stray can become hers (the pet store stays for the rest). The pet show: silly categories, a bribable judge, no betting.
**6. The Big Idea (roadmap 88) must know them:** farm + animals as WHAT / WHERE rows and as people who care ("a petting zoo on Avenue J", "ban roosters", "goats instead of lawnmowers", Yankel as an interest). Agree on the rows with the `ci/bigidea` session; it owns those files.

## Rules that hold
- **No animal is ever hurt, killed, eaten, lost for good or used up**, and none is a weapon that harms: chased off, scared, slobbered on, that's all. Named farm animals are never food; nothing is slaughtered, nor hinted at. Nobody hits one; a car always stops or swerves (check it: the cow in the lane).
- Nothing holy with an animal in it, ever (no sacrifice, no kapparos, not in a shul's sanctuary: someone kindly holds the rope at the door). Quiet on Shabbos and Yom Tov (animals rest, are fed, don't work). Nothing in Dina's mode.
- Rule 5: animals make life funnier and easier, not a coin machine; what comes from the farm is sold to somebody who has enough at some point; a sim test. More never makes less. No daily limits: an animal gets full, tired or bored, and shows it.
- Seen by everyone: an animal with her is on her update like her pet (`d.pe`), loose ones come from the clock. One animal along at a time is fine; choose what's best and write it down.
- Fits the hands: one ✋, no new menus, no new pop-ups; a row at most where the pet's row is.
- Fast: the animal kit (`features/pets/rig.js`) is one mesh each; a loose herd costs nothing until it's near.

## Order
Audit → **1 + 2 (the goat and the great escape), the first landing** → 3 → 4 → 5; 6 whenever `ci/bigidea` is ready for it. Each lands by itself, tested, looked at.

## Status
| step | state |
|---|---|
| audit | ✅ above |
| ① the goat at her side + every door answers | ✅ built 2026-12-22, tests `animalsrules` `animals` `animalsmp` `animalspics` |
| ② the great escape: the town's loose herd, the cow in the highway lane, a car always stops | ✅ built 2026-12-22, tests `animalsherd` `animalsloose` |
| ③ the pets' jobs + Mrs. Ganz guards | ✅ built 2026-12-22, tests `animalsjobs` `animalsherdmp`, pictures `APICS=hunt,goose,hood,point` |
| ④ the city needs the farm: the goat does lawns, no eggs while the hens are out, a hen's name on the cake | ✅ built 2026-12-22, test `animalscity` |
| ⑤ the city's own animals + the pet show | ✅ built 2026-12-22, tests `animalslocals` `animalsshow` `animalsrules` |
| ⑥ the Big Idea's rows | ✅ five rows, 2026-12-22, test `bigidearules` |

## Decided
- One animal along at a time, in the pets' own slot; her pet stays home meanwhile.
- Lent for the day: the next real day it is simply back at the farm. Her own goat from the pen stays as long as she likes.
- The goat comes to the player: a loose one in Midwood and Lakewood for 6½ of every 8 minutes, by a different shop each time.
- There was no parking ticket, wheel boot or stop-work order to eat (nothing like it exists as a thing in the world). It eats what does: LOST posters, FOR LEASE / HELP WANTED signs, Malka's ticket as she writes it, a file at City Hall (4 in 10 it's her own open camera ticket).
- Rooms: everybody objects, nobody stops her (rule 14). A shul, a yeshiva, the schools, a simcha: held outside, kindly, and no line inside.
- An animal does come into strangers' houses with her, sneaking or knocking.
- The herd: 11 of every 18 minutes in a town; the cow: 10 of every 14 on the highway (all three spots within a kilometre of the farm).
- Bringing them home pays an egg sandwich, trust and a line in the Shmooze, never coins: an escape comes back every few minutes, coins would be a faucet.
- Zalmen, Yankel's nephew, runs the wagon, so Yankel isn't in two places.
- A loose animal's position rides on the nearest player's own update. No relay change.

- ③ The dog no longer scares a pickpocket off 85 times in 100 before he tries (now 50): a dog that never has to catch anybody has no job. What he took comes back nearly always.
- ③ No level, no list, no word about "training": the dog gets better by doing it, and that's how you find out.
- ③ The parrot in court is a joke and a deed, not evidence: a verdict that hangs on a bird would be a second court system.
- ③ Hamster, turtle and goldfish have no job: they never leave the house, so nobody would ever see them do it.
- ③ Mrs. Ganz guards a machine at a price (15 % fewer customers): she doesn't know friend from foe. At a player's shop she only stands there: the buyers are real players.

- ④ The lawn is a homes favour like any other (their ledger, their slope), so it can't be a faucet; what limits it in the world is the goat's stomach.
- ④ Not built: a petting corner at a wedding or a school fair, wool, eggs carried by hand (the crates of `trade` already do that for coins).

- ⑤ What a local does with HER is on her own screen (two players can both walk Shoko home). Where they stand and what they do by themselves is the same for everybody.
- ⑤ The raccoon never lies: a tip that isn't true would be noise. He wants paying each time (a crust = two answers), so he isn't a free map of secrets.
- ⑤ Nobody can catch, own or enter Nudelman. Perel is the one stray who can become hers, and she decides.
- ⑤ The show pays a rosette and pet food, never coins: it can be played all day, so coins would be a faucet. It starts when she signs up (no waiting for a clock), and
  nobody can bet on it. It is hers alone: other players see the rosette, not the show.
- ⑤ The rivals get better with her wins, along a curve that stops: a good player still wins about 8 in 10 after 25 wins.
- ⑥ Yankel is not an 18th interest: every interest needs a line about every field, a face and a way to fight, for one joke. Rows and `say` lines instead. No petting ZOO on a
  lot: features/works would have to know how to build it; a petting corner (a service) stands on the pavement.

## Speed on LOW, Midwood on foot (whole frame, software WebGL, 8 alternated pairs on one page, `ANIMALS_PERF=1`)
Steps 1 to 4 on against off: the street 81.8 → 82.8 ms (+0.8 a pair), the herd beside her 82.3 → 84.5 ms (+1.6 a pair). Nothing to fix.

## Hand-over (after ⑤ + ⑥)
- The plan is finished. Ideas left: letting them out on purpose, hens inside the pizza shop, the sheep on the Q, another town's locals (Manhattan has none).
- Looked at: every local by its own hour, upright; the show upright and sideways; Lakewood's herd and choir; the cat and the mouse in the pizza shop (the mouse was
  too small to see: 2.6 → 3.6). Not looked at: Mrs. Perlman at her door (a car stood in front), the locals sideways, the bigger mouse, HIGH graphics, a real phone; LOW's speed with ⑤ in.

## Hand-over for ⑤ (done; kept for what it says about ③)
- ⑤ is: Mr. Feigel's pigeons, a cat that lives at the laundromat, a dog that waits at the Q every evening (names, a small life each on the world clock like
  `stray.js › slot`); a stray can become hers (`ctx.pets.adopt(sp, { free: true })` once each; the cap of 4 stays); the pet show: silly categories, a judge who
  can be bribed (rule 5 › corruption), no betting. ⑥: agree on the farm + animals as rows with the `ci/bigidea` session, which owns those files.
- The herd test was red on main before ③ (a sheep ran on the spot against something new on its street): fixed in `loose.js › step`.
- Two players herding: `animalsherdmp`, both screens within 2 m while they run. The relay drops a player's 7th note in a minute without a word.
- Looked at: the dog's chase, the goose, the hood, the nose, the lawn upright; the goat and the herd sideways. Not looked at: the mouse and the cat in a
  house as pictures (only played by the test), Lakewood, HIGH graphics, a real phone.
- `ctx.animals.around()` was offered to the ci/ruckus session so flying people miss the animals; whether they use it yet: ask / grep.

## Hand-over (from ① + ②, still true)
- Tested on the merged head (17 files): all green except `animals` (a slip in the test, fixed, green since) and `towntraffic` (once red under load, then
  green 2 of 2 here and 2 of 2 on main; that test runs without this feature, so its traffic changes do nothing there). Before the merge: 47 close files.
- Not run: the rest of the suite (the nightly run's), the two-player HERD (only the cow and the goat were tried with two players), HIGH graphics, Lakewood's
  herd, a real phone. Looked at: upright by day and night, the cow sideways too; the rooms and the goat on the street only upright by day.
- A new animal at her side = a row in pets/data.js `SPECIES` (`comes: "rope"`, or `"heel"` for the goose), its names at the end of `NAMES`, its letter at
  the END of `WIRE_ORDER`, a `SIZE`; `ctx.animals.take()` knows goats only today (make it take a species), `think()` in mind.js is the goat's mind.
- The pets' jobs hang on `W.mind` / `W.errand` (pets/world.js): a dog's nose = an errand that walks to a `secrets` place; careful, `W.mind` is only
  set for guests now (`p.guest` in index.js).
- Ideas not built: letting them out at the farm's gate on purpose; the hens inside the pizza shop; the sheep on the Q (agree with `ci/subway`).
- Fixed on the way, an old one: a dog that changed sides stayed 0.57 m from her instead of 0.95 (pets/companion.js; `petspics` caught it about one run in three).
- Not mine, seen on the way: `propsanim` is red (seen on this branch; not run on main itself: Coney's `herring:BONK` has no animation).
- Not measured: real milliseconds on a phone (the test clock fakes the timer; only draws + triangles are real numbers).
- Two test habits that saved an hour: `APICS=` / `ALOOSE_PART=` parts side by side (≤ 3 browsers), and strips of frames instead of stills.
