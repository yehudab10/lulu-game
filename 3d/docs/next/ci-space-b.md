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

(to be filled from the runs on this head)

## Left
