# The town watches (builder T, `ci/moon-t`)

While somebody walks on the moon the biggest screens of Times Square-ish show it, live, on every phone that stands there. Nobody up there: the ads, as ever, and once, after her own trip, her own walk ("EARLIER"), and the people round her turn and know her.
Off with the moon's own switch (`?moon=0`), overseas, in Dina's mode; Shabbos and Yom Tov the square shows only its own sign.

## What is where (`3d/js/features/space/moon/`)

| File | What |
|---|---|
| `live.js` | the only part that is there from the start: is she in the square, is there anything to see? `wire(api)` once, from `index.js`. Fetches the rest, drops all of it when she has left |
| `live-show.js` | the director: who is up there (`shared-net.js › listen()`), every row checked (`clean`), whose turn (12 s), which screens are free, whose paid turn it is, the ads back, her own walk once |
| `live-wall.js` | the picture on ten screens in one mesh, one draw, one sheet of words |
| `live-pic.js` | the little scene: `ground-scene.js` small, whoever is on camera, the ship (`far-ship.js › lightShip`), her own flag (`there-things.js`: her mop, the cloth and the hem she picked, where she put it), a painted Earth; one render target |
| `live-ground.js` · `live-fig.js` | the ground as the picture sees it, Earth over it · the figure (her own hair and the flight suit, posed by hand; her shadow is a second draw of the suit) |
| `live-lens.js` | three shots on a short rail (beside her, under Earth, close). Pure |
| `live-town.js` | the plaza looks up, films, points, throws its arms up when she jumps, waves back; her own walk: they turn round to her |
| `live-tape.js` · `live-rec.js` | her walk in ≤ 1.2 KB (`S.moon.tape`: up to four clips of 8 s: first steps, the highest jump, the flag, the picnic) · the recorder, up there, a part of `all.js` |
| `live-data.js` | numbers and words |

Tests: `moonlive` (one page, made-up walkers), `moonlivetwo` (two pages, the local relay). Looks: `scripts/space/moon-live.js` (what the screens show, on a bare page), `scripts/space/moon-live-lens.js` (the lens all over the ground, in node), `ML_SHOTS=<folder>` on `moonlive` (the square).

## Rules it keeps

- Nobody sends a picture. A phone in the square makes one listen-only join a visit and draws the rest itself.
- Screens are borrowed (`ctx.timessq.show / release`). Not touched: what somebody else shows something on, a picture hung for a night (`adspend/night.js`), the star on the plaza (her face hangs before ours). The ball, a drop, New Year: we aren't there. Her own new ad goes up: 50 s nothing of ours.
- **A paid ad has its turn.** A screen has three turns (`adspend`). A turn a player has paid for, hers or anybody's, runs as paid for: our picture goes off that one screen in strips and comes back after it. The moon has the turns of the companies and of nobody. Only the bent corners at the waist and the three big ones (`w3-big`, `e2-big`, `w2-big`) can be rented; the other five are the moon's all the time. Which turn is paid comes from adspend's own `place()` over `bookings()`, the round from the square's own `T.rota`, so it's the same on every phone.
- In EARLIER her flag stands there from the clip in which she plants it, not before.
- Under our picture the screens carry the gray house ad ("your ad here"), so the light of the whole square turns the color of the moon.
- The lens is never lower than her belt.

## Numbers (2026-12-27, software WebGL, four busy cores)

- In the square: one draw more. The little picture: 16–18 draws (her flag is one of them), 17 k triangles on MEDIUM, 22 k on HIGH (the ground 8 k, the figure with its suit the rest), 7 / 12 / 15 times a second (LOW / MEDIUM / HIGH): 3–5 draws a frame together at 60 frames.
- Script: 0.1–0.2 ms a frame, 1.1–1.5 ms in the frame that draws a new picture; 0.26 / 0.30 / 0.43 ms a frame on average at 60 (LOW / MEDIUM / HIGH; measured before the real ship and the paid turns went in). What the graphics chip of a real phone needs for it isn't measured.
- The ground takes about 0.7–1 s to make, a few thousandths of a second a frame. All of it goes when she leaves (counted: opened and closed three times, nothing stays).
- `S.moon.tape` ≤ 1.2 KB (first steps, a jump, the flag and lunch: 0.9 KB).
- The lens, all over the ground (120 walkers): never lower than her belt, never in anything, her chest hidden in < 0.1 % of the pictures.

## Left

- Whoever walks past on the sidewalk doesn't look up (only who stands on the plaza): `timessq/crowd.js` would need a word for it.
- In EARLIER she eats sitting on the bare ground: the tablecloth and the food aren't in the picture.
- Left out on purpose: cabs that slow down, a cart with moon kugel, a shop window in Midwood.
