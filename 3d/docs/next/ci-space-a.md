# 🚀 SCHLEP-X, part A: the place, the rocket, the launch seen from the ground (ci/space-a)

Plan: `ci-space.md`. All of it is in `3d/js/features/space/site/`, behind the switch (`?space=1`).

## What stands there
- **The place** (150 m left of the highway, lap 10305): the gate of two crossed brooms with Zanvil's booth, the lot, the gift shop with a snow globe on its roof, mission control (a drum with a ring of
  glass), the hangar with the next rocket lying in it half dressed (sparks at the vise), the crawler (a shopping cart, twelve times too big), the stand with benches and the big clock, the pad, the tower,
  the landing field (painted brooms, rope, bales, windsock, lights), Coach Springer's training yard. Two signs before it on the road, one after it for whoever missed it.
- **The Long Schlep** (`rocket.js`): a coffee pot 36 m high. `makeShip({ tier })` → booster, capsule, flame, legs, hatch, vent, night, heat.
- **The launch**: every quarter of an hour on the shared clock, worked out from the second alone. Steam, fire, one column of smoke that drifts, a ring in the clouds; the booster comes home (or lies
  down beside the X, slowly, nobody near); a scrub has a reason. From the road it's seen for 9 km, from Midwood and Lakewood as a light with a thread at the end of the avenues.
- **What the fire does** (`light.js`): it lights the grass, everybody warms on the side that looks at it, long shadows run away from it; at night the grass between the lamps is dark.
- **People** (`folk.js`): five with names and Reb Zev Volt, staff on their rounds, a crowd that comes, sits, stands up together, cheers. Drivers slow down, Getzel has an opinion, Ima texts (at most hourly).
- **Her eyes** (`watch.js`): standing still she follows it up with a long lens; one look or step of her own takes it back. Too near at zero (47 m): a word over the loudspeaker, then the wind walks her back.
- **Rooms** (`rooms.js`): mission control with the real pad in its window; the shop: five souvenirs, 4–140 coins, a pure sink.

## When it is there
- From the start: only `index.js` and `site-data.js` (the reservation, floor, signs, pin, the clock's four events). The rest is `launchsite.js` and what it imports: fetched within 2 km, or 75 s before a launch
  she could see. **Nothing that is there from the start may import the other files of `site/`** (the ride must bring `rocket.js` in late as well), or it all comes along.
- Built from 700 m, a line of the plan a frame (about 210 steps), its shaders made meanwhile (`warmIn`), its shapes shown two a frame, the smoke and fire made ready 40 s before zero. Put away at 950 m.
- Switched off or far away: no shape, no picture, no shader, no file (`spacesite` proves it).

## For the others
- `ctx.space.site`: `built()` · `rocket()` → the ship or null · `hold(who)` / `release(who)`: the lift and the arm are yours (the ship goes on by the clock) · `lift(k)`, `arm(k)` 0..1 · `hush`: no lines, no
  spots · `person(id)` → besen, tzenner, faivish, springer, zanvil, zev as they stand, or null. Hide one (`obj.visible = false`) and they stay hidden until you show them again.
- Events, near or far: `space:launch { n, t0, end, crewed }` (5 min before) · `space:zero` · `space:scrub { why, who }` · `space:booster { end }`; near: `space:site { on }` · `space:enter { room }` ·
  `space:souvenir { id, n }`.
- ✋ on somebody → `ways.talk(id, at)` when there is an offer, else a line. At = gate, hangar, control, yard, zev. **At the lift** (the tower's foot, 47.9, −58) → `ways.offers("tower")`; without a seat, a word from above.
- **C: the training yard.** Middle x 6, z 26; clear inside from x −1 to 13 and z 19 to 33 (14 × 14 m), flat, y 0. Fence 0.95 m high, posts with pennants at the corners 2.2 m. The way in is on the −x side,
  z 24.4 to 27.6. Coach Springer stands at (1.9, 28.4), inside it, by the way in; yours steps back by itself.
- **C: your `pane` (−30, 34) is inside the shopping cart** (it stands at −31, 35.5, about 12 m long; the clock's legs are at z 41). Free ground: (−38, 9).

## Only what the eye can see (`areas.js`)
- The hard things are one bag of corners with nine lists into it, one an area (front, stand, shop, hangar, control, cart, middle, pad, back), each with its **big parts first**. `Parts` notes how big a part looks; a part of size
  s is drawn up to s × `SEE[tier]` metres (LOW 210, MED 330, HIGH 950). One number (how far down the list) is all that changes while she walks. From the road one mesh (`Space_things`) draws all of it.
- A new part goes into its area by its middle. Something thin that stands against the sky and must be seen from afar: `piece(name, fn, loom)` (the tower has 3.2). Keep long rails and ropes in pieces of 34 m or less.
- Shadows: only parts of 0.3 m and more (0.9 m in an area over 18 m away), only areas that can throw one into the sun's square (`shaded`); people of ours only within 24 m. LOW has no shadows.
- On LOW thin tubes have three or four sides and the ship is a lighter one (`rocket.js › lite`); its lean copy takes over from 95 m (MED 100, HIGH 230; the painted signs stay on it but on LOW; `far(on, alone)`: without the capsule, on its legs). The hangar's inside is drawn only through its door.
- To see where the triangles go: `"weigh": true` in a shot (hides each kind in turn, says what is in the shadows); `"face": [x, z]` turns her own camera to a spot.

## Numbers
Software drawing at 960×540. Site alone (with it − without it): draws / thousand triangles. The road view counts what the shadows add.

| | LOW | MED | HIGH |
|---|---|---|---|
| from the road, 250 m (budget 6/18 · 9/40 · 12/60) | 6 / 16 | 9 / 31 | 9 / 32 |
| in the stand with the crowd (40/45 · 60/90 · 80/140) | 9 / 36 | 20 / 90 | 20 / 139 |
| lift-off at night, from the stand | 19 / 44 | 31 / 98 | 32 / 135 |
| the landing at sunset | 17 / 46 | 26 / 71 | 26 / 95 |
| a launch seen from Midwood | 4, then 3 / 0.2 | 4, then 3 / 0.3 | 4, then 3 / 0.5 |

The whole picture, everybody's things together (960×540, with the people there; thousand triangles, MED with shadows), before → after `areas.js`. Before is without Coach Springer (5.8 more, 11.6 with a shadow), who did not show then.

| | yard, to the pad | stand | pad | gate |
|---|---|---|---|---|
| LOW | 76 → 57 (ours 39 → 11, and Springer 6) | 90 → 63 | 71 → 45 | 46 → 59 (small things that were hidden are back) |
| MED | 167 → 124 | 210 → 163 | 145 → 103 | 135 → 126 |

By the fence near Getsh, upright, LOW: 45 looking at the place, **144 in 218 draws looking along the highway: the highway's own pieces are 97 in 152 of that**, ours 9.

Our share of a frame while she drives past at 30 m/s and it is built (LOW, 206 steps; ms, middle / 95% / 99% / longest): 0.1 / 0.6 / 2.7 / 11.4 (it was 0.1 / 1.8 / 9.2 / 19). Not measured on a real phone.

## Tests and pictures
- `SMOKE3D_ONLY=spacesite,spacelaunch` · `spacetwo` (two pages). `node scripts/space/site.js game <outdir> <shots.json> [quality] [WxH]` (`cost`, `drive: [from, to, m/s]`, `strip`, `room`, `town`: at the top of `site-game.js`).
- `3d/docs/qa/space-ship.jpg`, `space-lift.jpg`, `space-land.jpg`.

## Left
- Nothing here was measured on a real phone, and nobody has listened to a whole launch.
- People more than 11–13 m away are the crowd's plain figures: no faces (except behind the rope). More would cost HIGH its budget.
- In bright daylight the glow over the roofs is hardly there: the people and the sound tell her.

## Her own ship (`livery.js`)
`whose(flight)` → `ways.hull()` or, for a friend's booked flight, `decode(flight.hull)`. A new one is made a piece a frame and put there while she looks elsewhere, from over 420 m, or as the ride takes hold. The thing on the nose comes from `ways/richplay.js › NOSE`.
A friend's own rocket: one number 0..119 (`code` / `decode`). `after.theirs()` says it while they climb in, `flight.hull` once their second is known. Never swapped in the last 40 s before anything goes, nor in sight; as a guest beside them she never sees it change.
