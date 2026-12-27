# The town watches (builder T, `ci/moon-t`)

While somebody walks on the moon the biggest screens of Times Square-ish show it, live, on every phone that stands there. Nobody up there: the ads, as ever, and once, after her own trip, her own walk ("EARLIER"), and the people round her turn and know her.
Off with the moon's own switch (`?moon=0`), overseas, in Dina's mode; Shabbos and Yom Tov the square shows only its own sign.

## What is where (`3d/js/features/space/moon/`)

| File | What |
|---|---|
| `live.js` | the only part that is there from the start: is she in the square, is there anything to see? `wire(api)` once, from `index.js`. Fetches the rest, drops all of it when she has left |
| `live-show.js` | the director: who is up there (`shared-net.js › listen()`), every row checked (`clean`), whose turn (12 s), which screens are free, the ads back, her own walk once |
| `live-wall.js` | the picture on ten screens in one mesh, one draw, one sheet of words |
| `live-pic.js` | the little scene: `ground-scene.js` small, whoever is on camera, a simple Kneidel, a flag, a painted Earth; one render target |
| `live-ground.js` · `live-fig.js` | the ground as the picture sees it, Earth over it · the figure (her own hair and the flight suit, posed by hand; her shadow is a second draw of the suit) |
| `live-lens.js` | three shots on a short rail (beside her, under Earth, close). Pure |
| `live-town.js` | the plaza looks up, films, points, throws its arms up when she jumps, waves back; her own walk: they turn round to her |
| `live-tape.js` · `live-rec.js` | her walk in ≤ 1.2 KB (`S.moon.tape`: up to four clips of 8 s: first steps, the highest jump, the flag, the picnic) · the recorder, up there, a part of `all.js` |
| `live-data.js` | numbers and words |

Tests: `moonlive` (one page, made-up walkers), `moonlivetwo` (two pages, the local relay). Looks: `scripts/space/moon-live.js` (what the screens show, on a bare page), `scripts/space/moon-live-lens.js` (the lens all over the ground, in node), `ML_SHOTS=<folder>` on `moonlive` (the square).

## Rules it keeps

- Nobody sends a picture. A phone in the square makes one listen-only join a visit and draws the rest itself.
- Screens are borrowed (`ctx.timessq.show / release`). Not touched: what somebody else shows something on, the corner she has paid for herself, a picture hung for a night (`adspend/night.js`), the star on the plaza (her face hangs before ours). The ball, a drop, New Year: we aren't there. Her own new ad goes up: 50 s nothing of ours.
- Under our picture the screens carry the gray house ad ("your ad here"), so the light of the whole square turns the color of the moon.
- The lens is never lower than her belt.
