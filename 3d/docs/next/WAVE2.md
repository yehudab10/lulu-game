# The next phase — wave 2 briefs

Read `RULES.md` (same folder) first. Then your section here. Each brief gives the owner's words, what is already
there, and the shape of the answer — improve the details where playing shows something better.

## `ci/shops3` — better shops in every way

Owner: "Improved shops in every way."

What exists: `features/shops/` (Uncle Refael's car lot, the makolet, Shmerel's van, the Bling Bay, pizza shops, the
bakery; every purchase through `features/garage/buy.js`), `features/storefronts/` (one-joke walk-ins, data in
`data.js`), `features/clothes/`, `features/carcare/`, `features/dealers/` (Mazelati, Tushla — the best of them today:
use them as the bar), `features/playershops/` (her own shops — leave their economy alone).

Do this, in order:
1. PLAY first: walk into every shop on a phone-sized page (390×844) and with a pad. Write the 3 worst things about
   each in `3d/docs/next/ci-shops3.md` (≤ 25 lines total): nothing to look at, no reaction from the shopkeeper, a
   confusing card, a price she can't compare, nothing to come back for, a dead room.
2. Fix what repeats across shops ONCE, as a shared piece the shops call (not six copies):
   - **Goods you can see**: what's for sale stands on the shelf / the rack / the counter and is what she ✋ — not a
     list in a card. Owned / equipped / can't-afford shown on the thing itself.
   - **One buy card** in one style: what it is, what it DOES in plain words, the price, what she has now, buy with two
     presses, never below 0. A thing she can try first (a horn, a decoration, an outfit, a snack's boost) gets TRY.
   - **A shopkeeper who is someone**: looks up when she comes in, a line on entering / buying / leaving / walking out
     with nothing, a gesture (`person.act`, core/people.js › GESTURES), follows her with their head.
   - **A reason to come back**: stock that changes (a daily special at a real discount, one rare thing a week, seeded
     from the date so friends see the same), a punch card per shop (the 6th one free — a coin SINK that pays in goods,
     never coins), sold-out and back-tomorrow, hours on the door that match the world clock + Shabbos.
   - **The room**: a bell on the door, a till sound, music (`3d/js/score.js` › `ROOM_MUSIC`), nothing blocking the
     camera, the exit obvious.
3. Then per shop, the worst thing left.
Boosts from food / coffee belong to `ctx.perks` (branch `ci/perks`, features/perks) — call `ctx.perks.give(...)` if
it's on main when you get there; otherwise leave a one-line hook and say so.
Tests: extend the shops' own tests + one new `shops3` (every shop: walk in, see goods, the card, buy, the keeper
reacts, the special is the same on two pages on one date, a phone upright + sideways).

## `ci/roll2` — a roll worth pressing

Owner: "Rolling still doesn't seem to have a great use case most of the time." (It was just improved once —
`features/foot/lunge.js`, `ctx.foot.rollInto`, the sneak roll in `homes/house.js`, test `roll.js` — and that wasn't
enough: those uses are rare. The roll needs a use in ORDINARY minutes on foot, and the player has to SEE when.)

Shape of the answer:
1. **The button tells her.** When a roll would do something right now, the roll button lights up with a one-word
   label (DODGE · DUCK · SLIP · HIDE · TUMBLE) — the same way ✋ names what it will do. No new pop-ups. With nothing
   in reach it is a plain roll.
2. **Uses that come up every few minutes** (build the 4–5 with clean hooks; each is DATA in one table):
   - DODGE a car on foot: clipped by a car today = a lost heart. A roll in the last moment = a near miss, no heart
     lost, a small style line. This is the big one — she is among traffic all the time.
   - DUCK under / SLIP through: low gaps as shortcuts — under a closing garage door or a parking barrier, through a
     hedge gap or under a porch rail between two streets (a few marked spots per town in the town data, visible as
     gaps, both ways), under the bar's swing door, the airport's stanchion lines.
   - HIDE: roll into a hedge / a leaf pile / behind a parked car / under a table breaks a chaser's line of sight —
     law's and homes' view cones already exist; a hidden Lulu makes the cop search and give up sooner.
   - TUMBLE: a roll on landing (a jump, a vault, off a porch, getting out of a moving car, being thrown off a bike)
     cancels the stumble and keeps her speed; a missed one is the normal stumble.
   - a roll out of a grab (a cop's hand, a net, a crook's shove) with good timing; a roll through a puddle / leaf
     pile / pigeons already reacts — keep it.
3. **A roll chain**: roll → sprint comes out a little faster for a second, so a good player strings them. Stamina or
   a short cooldown so it can't be spammed across the map (it must not be faster than running over distance).
4. Friends see each other's rolls (the pose is already shared — check), controller / keys / touch all have it.
Tests: extend `roll.js` — each use really changes the outcome (heart kept, chase ends sooner, the shortcut lands on
the other street), the label appears only when it's true, no speed exploit over 100 m.

## `ci/alive` — places that move

Owner: "Some places can be missing animation prob." (A gesture system exists: `person.act(name, dur)` +
`GESTURES` in `core/people.js` — swing swat spray blow eat give toss place wear show sweep squeeze flinch dizzy
thanks; `features/lulu` gives every Lulu on foot a skeleton; `core/tween.js` moves things; `features/usables` moves
furniture. Most ROOMS and many street scenes still have people standing like posts and props that never move.)

Do this:
1. SURVEY cheaply, by script not by eye: one test-page pass that walks into every interiors def and each outdoor
   place with people (rest areas, the airport kerb + terminal, the shul lobby, city hall, the bank, the bar, the
   bowling alley, shops, the yeshiva, the hospital, the precinct, the school yards) and logs, per place: how many
   people, how many moved a joint in 5 s, how many props moved. Put the table in `3d/docs/next/ci-alive.md`.
2. Fix from the deadest place up, with SHARED pieces: an idle library (shift weight, look around, check a watch,
   talk with hands to the person beside them, sip, type, wipe a counter, read, rock a stroller, nod along) picked by
   seed + role so two people side by side don't sync; heads that turn to Lulu when she's near and to whoever is
   talking; people who react when she does something (a honk, a run, a roll, an item used near them); props with a
   loop (ceiling fans, a wall clock on the world clock, a blinking sign, steam, a swinging shop sign, a flag, a
   register drawer, a TV flicker, automatic doors that open for her).
3. Budget: by graphics level (`ctx.quality`), nothing per-frame for people off screen or far away, instanced crowds
   stay instanced. LOW keeps the cheap half. Measure a phone-sized page before / after in the busiest room.
4. Don't restage scenes other agents own (casino, hotel, airport stage 3 internals, homes' `scenes.js` staging) — add
   idles through the shared pieces so they pick them up.
Tests: the survey as a test (`alive.js`): every listed place has ≥ 60 % of its people moving and ≥ 1 moving prop; fps
in the busiest room no worse than before (within noise).
