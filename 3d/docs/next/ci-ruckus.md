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

## Hand-over (step 1 LANDED ON, 2026-12-22, c1700b48)
**What's there:** the engine (`features/ruckus/`, how to add things: ARCHITECTURE › Ruckus), hands + nine props, seven answers + four kinds of onlookers, somebody who hits
back, cousins, law, memory, ⚙️ gentle, the 🥊 button (finger both ways, pad, keys), strangers see it, the never list in Lakewood / Midwood / Coney / Manhattan, the camera's step.
**Tests:** `ruckus` · `ruckustouch` + `ruckustouchup` · `ruckustowns` · `ruckusfriends` (two pages: run it ALONE, slow next to others). Films: `scripts/looktest/ruckus.js <dir> <nature>
<weapon> <hold s> close|game|gametall <n> <every>` (env `OFF=3.6` = open road) · `ruckusperf.js [free]`.
**Learnt the hard way:** on foot `ctx.car.pos` is HER; online walkers follow the world clock (`ped.holdT` stops one); a ✋ press may sit her on a bench; polls on the fast clock can step over 3 s.
**Not done in step 1:** nobody has LISTENED to the sounds (synth, `sound.js`); the props weren't each filmed close; the owner has to answer the age rating (`store/OWNER_TODO.md`);
"no faucet" = a check of seven fights, not a long sim (needed the moment anything in here can pay).
**Animals (features/animals, landing after us):** never hittable (nobody offers them), but a flying person can still pass through one: give `engine.js › openWay` their places
and add them to `ruckustowns`. **The wire:** `RK:…` are codes 26–45 of houseitems' WIRE, live since c1700b48; anything new ("SLAP") goes at the END.
**Next, step 2** (nobody's yes needed: AGENTS.md › 5; the lines that hold still hold): cops + crooks fly too (their chase code owns their place: `foot.chase.p`, crime/porch, underworld's
pickpocket → a RigBody whose `move` writes back) · food (pies, kugel thrown, seltzer in the face; fights that spread) · breaking things (pooled, somebody sweeps, somebody pays) · the bar brawl
(rooms: people there are the interiors engine's, offer them; the dust cloud with arms, a shoe and a chicken) → 3 the ring + fights that come to her → 4 launchers, traps, machines → 5 friends.
