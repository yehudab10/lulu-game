# 💥 RUCKUS — cartoon violence, all kinds of it (roadmap 90: `ci/ruckus`)

The owner, 2026-12-22: "I'd even send out another agent to integrate more cartoon violence in the game. Since the game is 18+. I want freedom for different types of violence."
This widens the old tone rule (AGENTS.md §2): it said 18+ was "for the betting only". It is still a CARTOON.

## The idea
Today she can BONK a crook with a prop, tackle a runner, PIT a car. That's a special move for special people. Make it a LANGUAGE: she can start something with (nearly) anybody or anything, with whatever is around, and the world answers. Old theatrical cartoons are the model: huge wind-up, huge hit, a shape in the wall, birds round
the head, up again. The laugh is the timing, the sound and what happens NEXT.

**One engine, few rows** (`features/ruckus/`): a hit = WHO × WITH WHAT × WHERE THEY STAND. Each thing has weight, reach, noise and a signature; each person a nature; each place its breakables. New things and new people work with everything already there.

## The kinds
1. **Hands.** Shove, slap, the wind-up punch, trip, grab and throw, headlock and noogie, a belly bounce. Dodge (her roll), block, get thrown. Two against one; a pile that becomes a dust cloud with arms, a shoe and a chicken coming out of it.
2. **Anything she picks up.** The bag's props, and what's lying there: a chair, a bus-stop sign, a mop, a fish, a stop light, a tray, a mannequin's leg, somebody else's briefcase. Heavy = slow and gorgeous. Things bend round heads.
3. **Food.** Pies, kugel (dense), seltzer in the face, soup, a herring as a glove. Food fights that spread through a restaurant or a wedding by themselves.
4. **Launchers, traps and booms (made-up, silly, never a real gun):** the kugel cannon, a pickle slingshot, a seltzer hose, a boxing glove on a spring, a banana peel, a rake, glue, the paint bucket over the door, a piano on a rope, a crate of fireworks, a very suspicious cake. Bought from somebody shady, found, or built. They backfire.
5. **Cars and big machines.** Bumps, rams, tyres, a door opened at the right moment, a crane magnet, a forklift, a wrecking ball, the garbage truck.
6. **Breaking things.** Windows, hydrants, mailboxes, a stand of melons, a statue's nose, a rival's sign, a whole shop's china. It stays broken for a while, somebody pays, somebody sweeps.
7. **Made of it.** The basement gym with a ring (a trainer, silly opponents with names and habits, a belt; no betting) · a bar brawl that starts without her · a grudge match with somebody she wronged · the family's "conversations" and the ones they have with HER · a debt collector · a picket line that boils over · a hockey-style snowball / pillow / pie war.

## The people answer (this is what makes it a world and not a punch button)
By nature: runs, faints beautifully, hits back harder than you'd think (the bubbes are the strongest people in Midwood), calls six cousins, sues, films it, cheers, joins in, sells popcorn. Then: `react` (feared goes up, trusted down; the block remembers who started it), `law` (a cop who sees it, ASSAULT WITH A HERRING, court), the ER, the Shmooze, a grudge that finds her later,
`bigidea`'s FEAR, careers' family. **And it comes to her too:** people start fights with her, and she can lose. Losing = hearts and the knock-out as today, a shiner for an hour, a story people tell.
Right is possible: stop a mugging, protect a shop, be the bouncer. So is being the villain: rule 14, it costs what it costs.

## Feel (half the work)
A hit is: a wind-up you can read, a stop of 2–4 frames, squash, a big round sound, a flight with a silly arc, a landing, a beat, a reaction. Every weapon its own. Camera and rumble with restraint, reduced motion respected. Works with ONE thumb: no fight HUD, no combos to memorise; the hit button appears when it makes sense (the item button's place), hold = bigger, stick = where, roll = away. It must never go off by accident at somebody she wanted to talk to.

## Lines that hold
- **A cartoon:** no blood, wounds, gore, bodies, screaming in pain or cruelty to somebody helpless; nobody dies, ever: everyone gets up, dusts off, has an opinion. No torture, no strangling, no knives, no fire on a person. **No real guns or realistic weapons**, in anyone's hands; the silly launchers above are the answer. (Real guns would be a new question for the owner, not a builder's.)
- **Never at:** children (they aren't there: a fight doesn't start with a child in reach, and they are never hit, scared or used), animals, Ima and her family, Dina; anybody because of who or what they are; soldiers; anywhere holy or in a school. Nothing sexual, no violence between couples as a joke. Nothing that looks like terror: no bomb in a crowd, no vehicle driven into people as an attack (people jump out of the way, as today).
- **Other real players:** only if BOTH said yes to it, for that fight, off by default; never their coins, things or hearts beyond it; a decline is silent; block ends it. It is decided on each player's own device, as Player law is. Offline or busy = untouched.
- Not in Dina's mode; not on Shabbos / Yom Tov (she isn't out looking for trouble; people forgive each other before Yom Kippur).
- A setting, "Fighting: full / gentle" (gentle = shoves and pies only); nothing in the game REQUIRES hitting anybody.
- Rule 5: hitting people never pays by itself. Loot isn't a farm; jobs that pay are gambles with heat. Sim test.
- Light: a brawl of ten on LOW without a hitch; break-ables pooled; nothing per frame when it's quiet.

## The App Store (the owner wants web = iOS)
The kind is already described ("Slapstick crime… no realistic weapons"), but the amount changes. BEFORE the first landing goes live: send the coordinator one line for the review note and the answer for "Cartoon or Fantasy Violence" (Frequent); `store/RESUBMIT_18PLUS.md` is the coordinator's. The game's own first screen already says 18+.

## Order
1. The engine + hands + props + how ten kinds of people answer, on Avenue J, with the law and the memory → 2. food + breaking things + the bar brawl → 3. the ring in the basement + fights that come to her → 4. launchers, traps, machines → 5. with friends (both agree) and `ci/bigidea`'s fear. Each lands by itself, looked at in motion.

---
# HOW A HIT WORKS (written before the code, 2026-12-22)

**A hit = WHO × WITH WHAT × WHERE THEY STAND**, one function: `strike(attacker, victim, weapon, power 0…1)`.

- **WHO — a body.** The engine never touches "a person", only a *body* somebody handed it: `{ kind, nature, x, z, h, stunt(pose), end() }`.
  Two adapters: a passer-by of the crowd (instanced: `ped.stunt` = place, turn, squash, limbs — no new draw call, no swap of figures) and a
  rigged Person (Lulu herself, the cop on foot, a crook). **Nobody is hittable by default.** A feature has to offer a body; what offers none (children,
  animals, Ima's family, Dina, soldiers, friends and strangers online, keepers behind a counter) can't be reached at all. On top of that `NEVER` checks the
  offered ones again (a child's figure, a stroller, a dog on a leash, somebody praying, a quiet place).
- **WITH WHAT — a row** in `weapons.js`: weight (how slow the wind-up, how far they go), reach, noise, how she swings it, the sound, the stuff that flies, the word.
- **WHERE THEY STAND**: an open street = a long silly arc and a bounce; something solid behind them = a SPLAT, flat on it, then a slow slide down.
- **The timeline, the same for everyone** (`moves.js`): wind-up (readable, bigger with a longer hold) → contact: both freeze 2–4 frames, the victim squashed
  → flight (stretch, spin, legs going) → landing (squash, dust, a bounce) → **a beat of nothing**, birds round the head → up again → what THEY make of it (their nature).
- **What happens next** is `natures.js`: ten kinds of answer, data. Then the witnesses, then the law, then the memory.

**The press** (one button, the item button's place; nothing new to learn):

| | a tap | hold, let go |
|---|---|---|
| hands down (always, until she starts something) | as today: the thing in her hand does its usual job; empty-handed near somebody: she puts her fists up — nothing is hit | wind-up → a hit; she can still think better of it: walk/roll = cancelled |
| fists up (5 s after a hit or a tap) | a quick one: a shove / a slap / a poke with the thing | the big one |

Phone: the 🎒 / fist button. Pad: D-pad ↓, and R2's neighbour □ stays the roll. Keys: G. The stick picks who (the nearest one that way). Roll = away (nothing lands on her while she rolls).
✋ never hits: it's another button and pressing it puts her fists down.

## Decided
- A tap never hits with her hands down; a hold does. Empty-handed a tap only puts her fists up. (The brief: never by accident.)
- Pairs, porches, people at their own door, bikes and dog walkers can't be hit: company, family, riding, an animal on the leash.
- Israel: nothing at all (soldiers, the Kotel). Quiet 32 m round shuls / schools / the college; no start with a child within 6 m.
- The lawyer takes 12 coins once per hit person: a cost, never a payout. Nothing pays her.
- A roll in the wind-up calls it off; ✋ puts her fists down.

- **Step 4.** No fireworks and no cake left lying about to go off: the cake is handed to one person, who lifts the lid. No bucket over a door (doors are other features'). Launchers never cost her a heart when they go off the wrong way. Fishel's price rises with each thing bought or taken and eases off in ~20 min; nothing can be sold back.
- Cars, a crane, a wrecking ball (kind 5) are left out: a vehicle used on people is too near the line above, and the street's traffic already jumps aside.
- **Step 5.** Only in a 👯 group (both already chose each other), never strangers. The switch is each player's own, off; with it off an ask never shows and nobody is told. Nothing used up may be swung at a friend. In a group the street's people are still left alone.

## Hand-over (steps 1–5 built, all ON, 2026-12-22)
**Step 0 (looked at):** the grudge and the collector read well in motion (`scripts/looktest/ruckuscomes.js`). LOW, 4 alternated pairs (`ruckusperfgym.js`): a street fight 61.9 → 61.0 ms a frame, the gym's bout 21.8 → 26.7 ms (still lighter than the street).
**Step 4:** `toys.js` + `TOYS` (ARCHITECTURE › Launchers). **Step 5:** `pals.js` + `PALS` (ARCHITECTURE › With a friend).
**Left over:** food fights in a room (a wedding, the pizza shop) · grudges that bring a launcher · friends seeing each other's traps (they lie on her own screen only, and nobody else's player can slip on one) · the WIRE has 56 of 64 codes.

**What's there** (how to add things: ARCHITECTURE › Ruckus):
- step 1: the engine, hands + props, seven answers + four kinds of onlookers, somebody who hits back, cousins, law, memory, ⚙️ gentle, the 🥊 button, strangers see it.
- step 2: `guests.js` (the cop on her tail, the pickpocket, the porch pirate fly, then their own story goes on) · `food.js` (pies, a thrown kugel, seltzer; cream on faces; the food fight) · `things.js` (what stands outside the
  shops, the windows, the owner with the bill and the broom, the avenue's tab, pie tables) · `brawl.js` (the bar's cloud) · nobody lands on an animal (`engine.js › onAnimal`) · the camera's step aside is off on LOW.
- step 3: `gym.js` + `ring.js` + `ringdata.js` (Pincus's Gym: the bag, six opponents with a habit each, the ropes, the belt; NO betting) · `comes.js` (a mugging she can stop, a grudge, the avenue's collector).
**Tests:** `ruckusring` · `ruckuscomes` · `ruckus` · `ruckusfly` · `ruckusbar` · `ruckustouch` + `ruckustouchup` · `ruckustowns` · `ruckusfriends` (two pages: run it ALONE). Films: `scripts/looktest/ruckus.js`, `ruckusfood.js <dir> pie|seltzer|thing|window|stand [tall] [n] [every] [kind]`,
`ruckusbar.js <dir> wide|tall watch|in|pull` · `ruckusperf.js [free]`.
`ruckusring.js <dir> wide|tall <foe id|bag|room>` · `ruckusladder.js [bouts]` (how hard each opponent is for a masher / a hammerer / a reader; after any change to `FOES`) · `ruckussounds.js` (every sound measured, on a phone's speaker too: nothing under ~350 Hz comes out of one).
**Learnt the hard way:** a test's `t.until` has no bare `ctx` (use `__lulu3d.ctx`; the two new tests wrap it as `U`) · a FOR LEASE front may be a real player's shop: take one that's CLOSED for good (`addGoneSign`) · on foot `ctx.car.pos` is HER; online walkers follow the world clock (`ped.holdT` stops one); a ✋ press may sit her on a bench; polls on the fast clock can step over 3 s; with her fists up a tap is a quick one (a cop / a crook still gets the real one);
`ctx.town.fronts` are WORLD coords; `HZ.list` of features/animals is emptied and filled every tick (copy it); two white eye holes and drips on a face = a skull, not a pie.
**Not done:** the grudge / the collector were tested, not yet looked at in motion (the mugging was) · food fights only in the street (a wedding, the pizza shop: offer the room's people as `brawl.js` does) · the friends' view of a thrown pie / a broken window has its test in `ruckusfriends` · three of the crooks fly; the moped snatcher (he's riding), robbery's nephews and heist's people don't (offer them: `ctx.ruckus.addGuest`) · no long "no faucet" sim yet: nothing in here pays, everything costs (needed the moment something pays).
**The wire:** `RK:…` codes live in houseitems' WIRE: append at the END only.
