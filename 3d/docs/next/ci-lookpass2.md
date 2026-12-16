# ci/lookpass2 — hand-off (2026-12-16)

The coordinator's LOOK PASS 2: the highway drive out of Midwood and Lakewood, judged on a phone upright (390×844),
sideways (844×390) and small sideways (667×375). Fix list + BEFORE contact sheets on `ci/lookpass2`
(`3d/docs/qa/lookpass2-0N-*-BEFORE-2026-12-16.jpg`); each item on its own branch `ci/lookpass2-<name>`, cut from main,
landed by the coordinator after its before/after sheet. The picture tour `scripts/tests3d/lookpass2tour.js` (pictures
only, `LP2_TAG` / `LP2_VIEW` / `LP2_PART`) stays on `ci/lookpass2`.

| # | what a player sees | where | test | pictures |
|---|---|---|---|---|
| 4 | **The highway has traffic again after a day that starts at home.** Since `ci/hometown` (2026-11-22) the run's distance was measured from Midwood's street metre (~500 000 m off the highway's), the spawner's limit went below zero and no random car was ever added; the drunk / texting drivers never came either | `core/driving.js` (`G.trafS0`: the distance from where she joined the highway, either way along the lap), `roadevents/drivers.js`, `foot/index.js` (never below 0) | `lookpass2traffic` (+ `moves`: no road events while its combo runs out) | `lookpass2-04-traffic-*` |
| 1 | Upright on the open road the chase cam frames the road AHEAD: higher (×2.1), a touch further back, +4° of fov (was +16°), a small lens shift — the roof ~58% down, the horizon ~32% (was ~43%), the road ahead ~26% of the screen (was ~9%). Towns keep the old upright framing (the houses held the higher lens in) | `core/camera.js` › `UPRIGHT` / `UPRIGHT_TOWN`, `lensShift`, `cam.upright` / `cam.shift` | `lookpass2upright` (`LP2U_GRID` tunes) | `lookpass2-01-upright-*` |
| 2 | Lakewood isn't a sand lot: a town standing by the road keeps its own ground (the beach / desert sand fades out over its box, 28 m); Lakewood gets sandy-soil + pine-needle patches over green (`def.soil`); the highway's beach stays sand | `town/index.js` › `ctx.town.grounds`, `journey/env.js` (ground shader: `jT/jB/jS`), `towns/lakewood.js` (`soil`) | `lookpass2lkwground` | `lookpass2-02-*` |
| 3 | No top-down close-up in the car by a wall (every session's first in-car frame, at home): stopped with a wall behind, the lens swings round to the open side at its normal height; climbs only when no side is open; never far while moving | `core/camera.js` › `carSwing`, `SWING_TRY`, `MOVE_LIFT/RISE`, `cam.carSwing` | `lookpass2carcam` | `lookpass2-03-*` |
| 5 | Night (and blue-hour) clouds a soft moonlit blue-grey, not dark navy rocks by the moon | `atmos/sky.js` (`NIGHT` + the blue-hour keys: `cl/ce/cei`) | `lookpass2clouds` | `lookpass2-05-*` |
| 6 | A coin between the camera and her dissolves near the lens (ordered dither); one beside her / ahead stays whole | `core/coin.js` › `COIN_NEAR`, `coinNear()` | `lookpass2coins` | `lookpass2-06-*` |
| 7 | Sideways, a place's title card that can't go on the road sign docks top-left under the hearts + coins (it sat over the town's own 3D welcome sign) | `hud.js` › `sideDock`, `placeBanner(b)`; `style3d.css` `#banner.compact.side` | `lookpass2banner` | `lookpass2-07-*` |
| 9 | Pigeons with a body: rounded body + head, beak, eyes, a narrow tail angled down, two-layer wings folded inside the body's outline, pink legs, neck sheen + wing bars (vertex colours under each bird's tint); ~143 tris a bird, still one draw | `life/pigeons.js` › `pigeonGeometry()` | `lookpass2pigeons` | `lookpass2-09-*` |
| knock | A knock at a boxed-in doorstep: outdoors, when none of the talk camera's usual heights fits, the same ring of two-shots higher up (over the stoop's wall + railing) before giving up to the play camera | `core/talkcam.js` › `TALK.liftsHigh` / `liftsHighPort` / `highPen` | `lookpass2knock` (camfix's knock sweep, `CAMFIX_DOORS=11`) | `lookpass2-knock-*` |
| 10 | A bonked animal lands feet first and sits dazed under three drawn stars circling its head (was the 💫 emoji), then runs off — never belly-up on the road | `roadevents/animals.js` › `starRing`, `spinStars` | `lookpass2raccoon` | `lookpass2-10-*` |

Dropped: 8 (the "road ends in grass" was the picture tour's autopilot cutting across the on-ramp's infield).

## Left / found on the way
- **Door knock, a boxed-in stoop** (camfix `DOOR KNOCK up #30`): fixed on `ci/lookpass2-knock` (the high ring), but the
  failure is timing-dependent: it can't be made to fail on demand on main. Door 30 upright still falls back to the play
  camera locally — with the person in full view, so that's the right call. If it ever shows up hidden again, look at
  `talkcam.js` › `pick`'s rig-vs-best comparison.
- **A long line's bubble off the top** (sweepplaces2, Lakewood pizza ✋ gumball: "Is this the line for the line? I
  think t…" at 1.05 of the screen): which line comes is a random draw — with the traffic back the draws moved. Real for
  that line; not touched.
- Sideways, the NITRO / HONK / CAM column covers the town's 3D welcome sign for a moment as you drive in (left as is).
- A test that sets `ctx.G.invT` makes the car blink — pictures catch it hidden (not a game bug).
