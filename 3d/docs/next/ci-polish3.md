# ci/polish3 — hand-off (FINAL, 2026-12-15)

Coordinator's POLISH 3: six jobs left over from ci/polish1 (`3d/docs/next/ci-polish1.md` › Left). Each landed on its own
with before / after pictures, upright 390×844 and sideways 844×390, in `3d/docs/qa/polish3-*`.

## What landed
Commits on main: job 1 a2f0bc1 · job 2 1e1ac55 · job 5 e6fd916 · job 4 ce962a2 · job 3 b97deba · job 6 (with this note).

| job | what a player sees | where | pictures |
|---|---|---|---|
| 1 · the door talk camera, the safe part | a re-score that changes side is a CUT (it slid in a straight line past the pair for seconds, Lulu out of the picture); a shot that is still clean is kept. ci/polish1's `doorShot` scoring NOT taken | `core/talkcam.js` (TALK.cut, S.goal…, the "still clean" block in `pick`, the glide in `run`) | `polish3-doors-*`: 13 doors (seed 3115 + #0), before \| after: the same framing in both shapes |
| 2 · the camera over a house's driveway | at lakewood:201:88 with the camera swung −0.6 the lens stood 8 m out over the driveway behind the house's corner (the wall hid her, the minivan filled the picture); now it stops at the house's front | `foot/jump.js › camClip` (the open-lot branch also asks `houseFront`, skipping a ring she stands inside) | `polish3-drive-*` |
| 3 · purpose picture nits | see below | `purpose/semyear.js`, `tourjob.js`, `gifts.js`, `interiors/engine.js › burst` (life / up / gravity pass through) | `purpose3-*` re-taken |
| 4 · careers-nightcourt-pay | the pictures show the short toast | — | `careers-nightcourt-pay-*` |
| 5 · LOW's seated townswomen | LOW's rigid crowd: the legs hang from the hips she sits on (they came out of her chest, 0.35 m up) and the skirt lies over the lap (it stood round the legs like a pipe, poking through the seat) | `homes/rig.js` (THE DRAPE: `dr` per skirt vertex + `iSit` per person in the crowd shader; `drapePlan`, `sit()`, `drapeAt()` for tests), `homes/crowd.js › poseRig` | `polish3-low-compare-*` (before \| after: front, ¾, side) |
| 6 · the generators | `lib_people.py`'s skirt is an A-line (bm_cyl's radius1 is the BOTTOM: they were swapped); `assets_midwood.py`'s stoop railing is open; `town_mw_rowhouse.glb` regenerated (only its Iron changed: 72 → 792 vertices, the same railing `models.js › openRailings` built at load, which now finds nothing to do) | `3d/blender/*`, `models.js › aLineSkirts` (a generator-made A-line keeps its shape and still gets the knee + the apron fit) | — |

### Job 3, nit by nit (`3d/docs/next/ci-purpose.md` › Left lists them)
- **sc / sd** (the graduation): the lens stood 1.25 m off the menaheles' shoulder and a sideways phone brought it nearer
  (`land: 1`): half her face at the right edge. Now 2.3 m off, `land: 1.25`: sideways she's whole at the side, upright out
  of the picture. **Confetti**: two bursts shot up out of the picture and died in 0.9 s; now a pop + a shower falling
  round Lulu and Ima for ~2.5 s (a test holding the beat with `X.pause = "peak"` keeps it falling).
- **te**: the tell shot's lens now has to be 1.5 m clear of the street crowd (`homes/crowd.js › C.peds`) and tilts a
  little on a sideways phone. Better (Lulu whole, the four clear) but a WALKING passer-by can still clip the right edge
  sideways — the check is made when the shot starts, not while it holds.
- **tb** (sideways): the ask's choice box covered Lulu: on a sideways phone the shot aims 1.6 m lower (a tell line 0.6).
- **hb**: the gift is held up at the chest (it sat low in a lap) and grows a little as it's handed over (all three
  receivers: Ima, Bubbe, Heshy).
- **pb / pc**: the pictures wait for the line to finish typing. The wardrobe behind Bracha is still there (the room's own
  talk two-shot; moving it means moving Bracha or the wardrobe in the dorm — not done).
- **r2** (sideways, the wardrobe corner): NOT changed — it's luluHome's own play camera at the shelf; what I'd change: the
  room camera fading a near-lens wardrobe the way the street fades a near-lens tree.

## Test changes (no budget loosened)
- `camfix`: `CAMFIX_DOORS=<seed>[:i,j]` contact-sheet mode (from ci/polish1); the cover probe skips `lifePuffs` (breath /
  chimney smoke: see-through particles, switched on in the cold months by the device's date — they turned doors #70 / #90
  red on 2026-12-15); the hotel-desk step reads `ctx.airport.planned` safely.
- `polish1door`: `POLISH1_AT=<id>@<swing>` shoots both shapes. New test `polish3low` (LOW drape: standing moves nothing,
  seated the skirt reaches over the thighs, the rig's parts unchanged).
- `purpose3pics`: sc taken 3 frames after the peak; pb / pc after the line has typed.

Job 6 checked: the regenerated npc_woman / homes_mom (NOT committed) with today's `models.js`: polish2skirt (A-line
0.185 / 0.261, the knee ring, seated drape) and polish3low green, pictures right.

CI: one full-suite run on the branch (49477190675) — all green but careersnight + midwood (a lost page / a timeout on the
runner); both pass locally on main AND the branch.

## Left
- People NOT regenerated: a full `make_assets.py` with today's Blender (pip `bpy` 5.3.1; the committed files say 5.1)
  rewrites every sphere (eyes, hair, cheeks) with float noise — ~80 .glb files for no visible change. The generator is
  fixed; the next agent who regenerates people gets the A-line from the generator, and `aLineSkirts` handles both.
- r2's wardrobe corner; the wardrobe behind Bracha (above).
- LOW's seated woman on a LOW seat (the tiny chairs) has no knee fold — LOW legs are rigid sticks.

## Round 2 (the coordinator's follow-ups, 2026-12-15 afternoon) — on branches for the coordinator to land
This session's permission check refuses pushes to `main`, so each change is ONE commit on its own branch, cut from main:
| branch | what | pictures |
|---|---|---|
| `ci/polish3-crane` | stopped close at a house's front over its driveway, the lens CRANES up (≤ 1.3 m, eased) and looks ahead + down (`foot/jump.js › camClip` returns `crane`, carried through the tree / leaves returns too; `core/camera.js › orbit` › FREE.crane; `cam.free.crane` for tests) | `polish3-drive-compare-*` (before \| landed \| crane) |
| `ci/polish3-knee` | LOW seated townswomen sit on a KNEE: thighs along the seat (−1.4), shins down, feet under the knees, the skirt falling from the knee (`homes/rig.js` › `dk` per vertex on the skirt + both legs, `iSit` on the legs too; only rigs whose legs have models.js's knee ring — men keep −1.12 straight) | `polish3-low-knee-*` |
| `ci/polish3-shirt` | no shirtless dad: at the door always dressed (`homes/index.js › answerAt`), the guest man dressed, indoors the bath-time look a bathrobe over pyjamas (`house.js › DAD_LOOK.towel`, exported; lines reworded) + test `polish3robe` | `polish3-door167-shirt-*`, `polish3-robe-compare-*` |
- Door #61 (sideways, Lulu behind the railing): NOT the keep rule (without it: the same shot) — run-to-run household
  differences + the old slow slide. Left as is (coordinator); doorShot stays parked.
- camgarage's 0.61 m jump (> 0.6) on one run: noise — passes on main and on the branch on a re-run.
- LANDED by the coordinator: crane + knee + shirt/robe (e6d1b86), then the "?"-off-the-bubble + holy-lines commit.
- `ci/polish3-bubble` (28075b8, for the coordinator to land): a resident's bubble in a room keeps off its speaker's face
  (`interiors/fx.js › layout`: own head weight 8 → 24, shrink floor 0.8 → 0.6, chest spots fy −1.2 / −1.6 tried), and the
  "?" / "!" keeps off HUD chips (`homes/house.js › placeInd / indClear`: above the bubble, else left, else right; checks
  `H.hudRects()` + `.int-meter`). Pictures `polish3-bubble-compare-*`. interiors, roomcam, artpassrooms, homes, polish3robe green.
- Holy things out of the household lines: tefillin → car keys, the mezuzah door line, the bentcher souvenir → a napkin,
  Zeidy's dvar Torah → his story about 1962.
