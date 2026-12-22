# 🐐 The animals get out — the farm and the pets, part of the whole game (roadmap 89: `ci/animals`)

The owner, 2026-12-22: "maybe send out an agent to figure out how to integrate the farm and animals more with the game."

## What's there, and what's wrong with it (read from the code, 2026-12-22)
Kugel Acres is good and finished: 31 named animals, Yankel, a petting zoo, her own pen, other players' pens, the farmer career, farm-to-table crates (`trade`). The pets are good too: they follow, sit, ride in the car, do tricks.
**But the farm is an island.** No animal ever leaves it; outside the farm only the farmer career, the crates, the pet store and an arcade prize know it exists. A pet comes along everywhere and has almost nothing to DO: a dog barks at a pickpocket (`underworld`), and that's about it.
So: not more farm. **Two-way roads: animals come into the city, the city needs the farm, and an animal at her side changes what she can do.**

## First: the audit (half a day, before building)
Every animal / pet × every place she goes: what happens today when she walks in with a goat, a dog, a parrot? Who says something? Write the table here (honest, like `ci-props.md`), then order the list below by "how often would a player meet this". Change the list if the audit says so.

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
