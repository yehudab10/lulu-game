# ci/alive — places that move

## Plan (≤ 15 lines)
1. SURVEY by script (test `alive`): walk into every interiors def + the outdoor places with people, log per place:
   people, how many moved a joint in 5 s, how many props moved. Table below (before → after).
2. ONE shared idle library, `core/idles.js`, inside every core/people.js Person: standing / sitting with nothing else
   asked → weight shift + a slow look around + an idle clip every few s (watch, look, scratch, fold, hips, sip, phone,
   stretch, shrug, nod, type, wipe, read, rock, sigh, clap, groove) picked by seed + ROLE (clerk, guard, wait, seat,
   study, parent, fan, listen) so neighbours never sync; hands that talk when `talk`; `person.lookAt / glance`.
   Every room / street feature gets it for free (shops3's keepers too — they can set `person.role`).
3. Heads: the interiors engine turns people's heads to Lulu when she walks near + to whoever is talking.
   `reactNear(kind, x, z)`: people near react when she honks, rolls, jumps, uses an item (look / flinch / clap).
4. Props with a loop (`features/alive/`): ceiling fans, wall clocks on the world clock, a blinking sign, a TV flicker,
   steam — found by name in the room sets + added where a room has nothing moving.
5. Budget: idle clips + glances only within the level's distance (LOW 14 m · MED 32 · HIGH 60), no allocation; `?idle=0`.
   Don't restage casino / hotel / airport internals / homes' scenes.js / shop rooms (ci/shops3) — they pick it up via Person.

## Survey (before → after)
(filled by the test)

## Left
