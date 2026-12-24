# 🚁 The helicopter for a six-minute trip, and gold everything (`ci/chopper`, roadmap 102) — plan + hand-over

`features/chopper/`, `ctx.chopper`, switch `data.js › SWITCH` (`?chopper=0` off). The coordinator lands from the branch; this file is kept current.

## The idea in one line
Captain Hoch owns a helicopter and is afraid of heights. He takes you from Midwood to Lakewood with his eyes shut, you hold the stick, and when you
have found your other shoe the bus is already there.

## What was measured (2026-12-23, software WebGL, MEDIUM, 844 × 390; draws / triangles hold for any machine)
| Midwood | draws | triangles | |
|---|---|---|---|
| Avenue J from the street | 148 | 105k | what a phone draws today |
| from 60 m up, as the game is now | 326 | 115k | **empty lawns**: the town hides a block that a STREET camera can't see (`town/index.js › cullClusters`) |
| from 30 / 60 / 90 m, nothing hidden | 395 / 497 / 519 | 268k / 332k / 361k | looks great: roofs, avenues, the Q's embankment, the skyline in the haze |

- Fog ends at 640 m, the camera sees 2,200 m. No hole at the horizon: ground, haze and hills go on.
- One lap is a road 16 km long. Midwood's exit is at 3,600 m, JFK's at 8,800, Lakewood's at 12,000, both towns on the same side: 8 km as she flies.
- The Mazel Trails coach already carries her along it as a foot script: the road streams under her feet, the towns hand over at their lines.

## Decided
- **No cut and no closed set: she flies over the real road.** Midwood's roof → along the highway → Lakewood, about two minutes at ~62 m/s, with the
  traffic, JFK and the farm under her. The far towns with their own origin (Manhattan, Coney Island) get a cloud as the seam, in a later step.
- **Her hand is on the stick within limits**: a corridor (35 m to the sides, 18 m up / down) that closes near the pads. No free flight: beyond the
  road's strip nothing is built, and that would be the hole in the world.
- The town gets a "seen from above" mode (one switch, `ctx.town.above`): no hiding by street sight lines, each look with its own reach. Up there
  the sun's shadow map (a box of ±38 m round her feet) fades out and is not drawn: it pays for most of the houses.
- The building stands in an empty lot on E 34th St, a block and a half from Lulu's house: the block that gets the noise is her own.
- Not a shortcut: the form, the stairs, the wind, the shoe. It costs, it never pays.

## Steps (each lands finished and ON)
1. **The helicopter**: the building + roof in Midwood, the field behind the trees in Lakewood, Captain Hoch, the form, the climb, the flight both ways
   and "once around and home", the stick, the talk, putting it down (on the H · beside it · in the wading pool), the shoe, friends see it fly.
2. **What it does to the block**: hats, leaves, laundry, Mr. Pinter's papers, car alarms; the roof where it may not land + the fine; the petition; the
   Shmooze; the crooked permit; buying it (a hangar bill), JFK and Manhattan's edge, a friend in the back seat, the yacht's deck (`addPad`).
3. **Gold everything**: a gold-plated car of hers, the gold phone case, the toilet that greets her by name, gold things for homes she owns.

## Contract (for the sister sessions)
- One more place it can go = an entry in `cloud.js › POSTS` (a town with its own origin). There is no `addPad` service: nobody needed one.
- Events: `chopper:up` { from, to } · `chopper:down` { at, how } · later `chopper:wind` { x, z, r } · `chopper:bought` · `chopper:fine`.

## Done
**Step 1 (sha 9ce89924, the close set runs on exactly that):** the building + roof in Midwood, the field in Lakewood, Hoch, the climb, the flight both ways + once around, three views, the question, the stick
alone, eyes shut, the landing (letter · beside · pool), the shoe, friends see it (0 messages). Tests `chopperrules`, `chopper`, `chopperback`, `chopperfriends`.
**Step 2 (on the branch after it, tests `chopperblock` + the longer `chopperfriends`; not landed):** `block.js` Mr. Blech's nine papers, the laundry on Hoch's roof, two car alarms (`ctx.life.alarmAt`), the noise
that adds up, Mrs. Feldheim's petition (sign it yourself · windows 240 · a seat by the window · City Hall's letter + the Shmooze); `roof.js` the wedding hall's roof, Officer Blum, the laminated permit (0.7 × 0.8ⁿ);
`own.js` hers for 64,000, fuel, 320 a played day, two days owing and it's gone; a friend on the folding stool (one small event a trip: `chopper` { t, id }; she flies her own copy of the trip and follows the other's).

**Step 3, gold (on the branch, test `choppergold`; not landed):** the car, the toilet, the phone's case. And the helicopter itself, once it's hers (18,000).

**Landing 3 (on the branch, tests `chopperjfk`, `choppercloud`, `chopperyacht`):** JFK's private terminal, the cloud, Manhattan's heliport, once around the harbor, the H on her own yacht (`ctx.yacht.pad`, the yacht session's half).

**After landing 3 (the coordinator's wish):** the first view of Manhattan: `harbor.js` (the park round the tip, short tunnel mounds from the air, water to the haze, lamps at night). See it: `node scripts/chopper/look.js <dir> harbor river [up] [night] [low|high]`.

## Left, in this order
1. A friend along through the cloud (the seam is two scripts; the guest's copy would have to cross at the same moment).

## What to know
- A site is built all or nothing (`index.js › build` / `raise`): on the highway the people's models may not be loaded yet, and a build that broke halfway was tried again every 0.4 s (3,100 draws). `folk()` waits for them now; `airport` runs with the helicopter on.
- `airport` › "pushing the runway fence = the joke" is red on plain main too (faa6360c, 2 of 2): the event fires, the check looks too late.
- Test in a separate worktree (`git worktree add --detach ../lulu-test <sha>`): runlocal reads the files you are editing.
- `scripts/chopper/look.js` steps the trip by hand between pictures, so bubbles pile up there; in the game they don't.
- The five-limb townspeople have no Head: a hat goes on `limbs.Body`.
