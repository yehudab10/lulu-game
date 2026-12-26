# SCHLEP-X, part B: the ride and space (`features/space/orbit/`)

The plan is `ci-space.md` (sections 3, 4, 7, 8, 9, 11). This is what stands, how to look at it, what it costs, what the others may use, what is left.

## What is built

One shot from the lift's door to the grass, a foot script stepped by phases (`PH` in `trip.js`):
`lift · arm · enter · straps · count · climb · hush · drift · window · dock · through · room (scope, ima, soup, sit) · gloves · lock · walk · reel · comein · leave · belt · flip · burn · fall · touch · field`.

| File | What |
|---|---|
| `index.js` | `ctx.space.ride`; fetches the rest late (when she is on the site, at the latest when she goes) |
| `ride.js` | the little others need without a ride: `RD`, `SEATED`, `SHOT`, `say`, `lulu`, `tall`. Nothing heavy may be imported here |
| `all.js`, `trip.js` | the ride: up to the window, starting, ending, the held count, the couch beside her |
| `aboard.js`, `station.js`, `scope.js`, `float.js` | Far Rockaway, Mr. Vayter, soup, telescope, Ima, sitting with him, floating |
| `walk.js` | gloves, the lock, the tether, the antenna job and its grade, being reeled in |
| `home.js` | the seat, the turn, the burn, the fall under three tablecloths, the field |
| `net.js` | a longest time for every phase, and the next safe part when one is late or throws |
| `earth.js`, `sky.js`, `light.js`, `orbit.js` | Earth, stars, moon and sun, their light, where she is over |
| `outside.js`, `below.js` | the scene of space; the cloud and the coast below on the way up |
| `cabin.js`, `suit.js`, `actor.js`, `lens.js`, `room.js`, `steps.js` | the Kneidel inside, the suit, acting, the camera, light, making things a piece a frame |

The world hands over to space in the white of the cloud (`path.js` `T.swap`). Shaders are compiled while she is in the lift.

## Earth's maps

`scripts/space/earthmaps.py` + `earthdata.py` bake `3d/assets/space/earth-*.webp`: our own drawing over Natural Earth coasts, lakes and rivers (public domain), read from two npm packages that carry it as TopoJSON, neither of them shipped: `world-atlas` 2.0.2 (ISC; land only) and `sane-topojson` 4.0.0 (MIT; lakes and rivers only). No borders, no names. Heights, climate, lamps and clouds are ours.
The square corner one sees over the Atlantic is the real northwest corner of the Iberian coast, not a fault in the map.

## Looking at it

- Earth alone, in seconds: `node scripts/space/earth.js out.jpg high 844x390 day dusk cities` (no names = a sheet of all views)
- the rooms alone: `node scripts/space/ride.js`
- the ride in the game, stepped by hand: `scripts/testslot.sh node scripts/space/ride-game.js <dir> "T=16,window@10,press,room@4,at:soup,press,wait:3,pic:soup" medium 390x844 '{"go":{"quick":true}}'`
- by hand: `ctx.space.ride.go({ way: "test", role: "crew" })`

## Tests

`spaceearth` (maps, light, night, nothing left) · `spaceride` (the ride, cut short in three ways, the held count at 20/30/60 steps, code that comes late or not at all, leaks) · `spacewalk` (the room, the job, being reeled in) · `spacenet` (Go home from 26 places, six phases broken on purpose). `scripts/space/ridelib.js` steps a ride for any test.

## For the others

- `ride.go(o)` → `{ how, secs, saw, job, walk, vayter, souvenir, landed } | null`; null = it didn't leave. If its code is slow or lost, Mrs. Tzenner says so first.
- `ride.couch(person)` before the engines: a figure in the other seat → `{ say, look, out } | null`.
- `go({ pace })`: a second on the shared clock, or `"wait"`: the count stands still (20 s at most), liftoff is booked once, when it runs again.
- `ride.warm()` fetches the code early; `ride.abort()` puts her back on her feet from anywhere.
- Events: `space:board · orbit · window · walk · job · home · book`.
- In space `ctx.view = { space, scene, camera, frame }`; the towns are not drawn.
- The net says `[space ride] net: <phase> → <next>` with `console.warn`: a test that sees it has found a fault.
- After a merge: `node scripts/space/imports.mjs`.

## Numbers

Measured on this head in software WebGL on a busy machine: draws and triangles are real, milliseconds are only good as ratios. Nobody has run it on a phone yet.

| draws / thousand triangles | budget in space | window | room | walk | hatch | belt | climb T 20 | fall | touch | field |
|---|---|---|---|---|---|---|---|---|---|---|
| LOW 390x844 | 35 / 45 | 17 / 25 | 24 / 39 | 24 / 25 | | 26 / 41 | 38 / 47 | 39-47 / 56-61 | 51 / 62 | 40 / 48 |
| MEDIUM 844x390 | 55 / 90 | 17 / 39 | 24 / 46 | 23 / 33 | 31 / 88 | | | 37-48 | 55 | 40 |
| HIGH 1280x720 | 80 / 160 | 17 / 39 | 23 / 46 | 23 / 33 | 31 / 88 | | 39 / 63 | 31-46 / 50-95 | 89 / 133 | 56-67 / 96-114 |

Climb, fall, touch and field have the world outside the window: they are the world's draws plus a few.

- **Made ahead, in the lift:** 15 parts, a slice a frame. Longest slice 6-9 ms (suit, cabin, scene of space), 100-150 ms in all; on a loaded machine single slices of 13-27 ms were seen.
- **Longest frame, ms, first trip / second trip** (195x422, real time, `ride-frames.js`; aim: 1.5 x the pad's longest from the arm to the window):

| | pad | straps | count | cloud | rest of the climb | window | fall |
|---|---|---|---|---|---|---|---|
| MEDIUM | 266 / 106 | 361 / 284 | 241 / 102 | 34 / 91 | 115 / 125 | 93 / 97 | 385 / 96 |
| LOW | 196 / 37 | 293 / 230 | 117 / 35 | 37 / 22 | 94 / 94 | 80 / 44 | 183 / 98 |
| HIGH | 105 / 137 | 405 / 314 | 313 / 127 | 104 / 106 | 123 / 141 | 93 / 94 | 318 / 155 |

  The aim is met on the first trip on LOW and MEDIUM. The straps miss it on every second trip and on both of HIGH; HIGH's count and fall miss it on the first. (LOW's second trip had an unusually quiet pad, 37 ms, so its climb and fall miss it too, at 94 and 98 ms.) Not measured: the longest frame in the room and on the walk; the script goes home from the window.
- **The change in the cloud** used to be one frame of 260-450 ms: the first drawing of everything in space at once. Now each piece is drawn once, unseen, while she straps in (`trip.js`, `rehearse`), which is why the long frames sit there, in a picture that hardly moves.
- **Shaders at the change:** the same number before and after (135/135 LOW, 149/149 MEDIUM).
- **Third trip against the second:** nothing of ours left behind (`spaceride`); what differs is the street's cars.
- **Earth's maps:** 165 KB on LOW, 383 KB on MEDIUM, 428 KB on HIGH.

## Left

1. A real phone: the straps, the change in the cloud, and heat over a whole ride.
2. The straps' long frames: the pieces could be spread over the lift too, or the biggest cut.
3. The first seconds under the parachutes on HIGH (318 ms on the first trip).
