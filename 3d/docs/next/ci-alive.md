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

## Survey (before → after) — people who moved a joint in 5 s · props that moved (test `alive`, MEDIUM, 2026-12-05)
| room | people before → after | props before → after |
|---|---|---|
| bar | 2/8 → 8/8 | 7 → 8 |
| school | 2/3 → 3/3 | 4 → 3 (+ clock already) |
| hospital | 1/4 → 4/4 | 3 → 5 |
| police | 2/2 → 2/2 | 2 → 5 |
| beach | 2/7 → 7/7 | 18 → 18 |
| home (a house) | 2/3 → 3/3 | 5 → 3+ |
| bank | 1/5 → 5/5 | 1 → 2 |
| luluHome | 0/2 → 2/2 | 0 → clock |
| realty · realestateHouse | 0/1 → 1/1 | 0 → clock |
| courthouse | 0/4 → 4/4 | 0 → clock |
| roadside trooper / court / Hatzalah / first aid / weigh / clinic | 0/1–2 → all | 0 → clock |
| shul | 2/5 → 5/5 | 0 → clock |
| city hall | 0/7 → 7/7 | 0 → clock |
| lanes | 0/3 → 3/3 | 0 → ceiling fan |
| yeshiva | 1/5 → 5/5 | 6 → 23 |
| pizza · bakery · clothes (ci/shops3's) | 0/5 · 0/5 · 0/2 → all | not touched (theirs) |
| casino (theirs) | 0/6 → 6/6 | not touched |
| terminal (theirs) | its own people (not Persons) | 40 |
| streets | Lakewood 1/1 · Midwood none near home; the porch crowd (instanced) now idles too | — |
Cost: ~0.0012 ms a person a frame (city hall, 7 people: 0.0018 → 0.003 ms each).

## Dark pictures (the coordinator asked, 2026-12-05)
- The makolet has no room: its counter + table stand OUT on Main St, lit by the world clock. `shops3` pins no hour, so at
  night (+ software WebGL in the test browser) the street and Lulu go near-black; my run of `shops3 --shots` landed in
  the day and she reads fine. Night + software WebGL, not a missing light — left as it is. Every walk-in room in the
  `alive` survey is lit by its set's own indoor light at any hour (screenshots: no dark room).

## Left
- Outdoor props with a loop (a swinging shop sign, flags on more buildings, blinking signs) are the town engine's —
  not touched. The JFK terminal / casino / hotel rooms get the idles through Person but no props from here.
- ci/shops3: their keepers already idle (Person); they can set `person.idleRole = "clerk"` and call
  `ctx.alive.loop(rt, "clock" | "fan", at)`; the shop rooms are in `ALIVE.SKIP` until they want it.
