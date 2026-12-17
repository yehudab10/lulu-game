# ci/lookpass7 — hand-off (look pass 7: five polish groups, 2026-12-17)

The coordinator's five groups, one branch each, cut from main 261b608 and merged with main 7081bbe before the last
push. Every group has a new test that fails on main and passes on its branch, plus BEFORE | AFTER pictures at 390×844
(upright), 844×390 (sideways) and 667×375 (small phone) under `3d/docs/qa/lookpass7-*`, with a contact sheet per group.
Tests were run locally, one browser at a time (`flock /tmp/lulu3d-browser.lock`). No full-suite run was dispatched.

| group | branch | what changed | test | pictures |
|---|---|---|---|---|
| A car-care | `ci/lookpass7-carcare` | **Cards** (wash / body / tires / mufflers): every tile and the big picture is drawn in the icon family (`carcare/art.js`: sponge, hammer, toolbox, plunger, three tire sets, three exhausts). The head line is a drawn meter (the car in its paint, then dirt segments / dent pips / a tread bar / loudness segments, and one word). Tile lines are ≤ 10 words. After a buy the card shows the joke's first sentence and the attendant says the rest. Sideways, the card hugs its tiles (`.cc-card`, centred) instead of filling a full-width box. The ✋ prompts and titles use the drawn picture; Gas & Gossip has its own (a cup with a speech bubble). **Bug fixed:** every attendant line on foot went to banter's driving bubble layer, which clears itself outside a drive, so Bracha's gossip, "bring the car" and the wash jokes never showed. They now use foot's bubbles, and a talkcam beat frames the speaker. The 📱 Map pins: the wash is now 💦, tires 🔧. | `lookpass7carcare` | `lookpass7-A-*` |
| B clerk | `ci/lookpass7-clerk` | `interiors/fx.js`: a room bubble that would overlap an open card (`#screenCard`) slides up above it, if it fits under the screen top and off the HUD. Otherwise it isn't drawn while the card is up. | `lookpass7clerk` | `lookpass7-B-*` |
| C map | `ci/lookpass7-map` | The sweephealth failure was a stale test (the row's no-break space since aff64e6); main fixed it separately in 7ef0053e. This branch holds only the coordinator's follow-up: sideways, the Map's filter chips stay pinned whole at the top of the scrolling places column (`pins/map.js`). | `sweephealth` (+ the chip-row check in all three shapes) | `lookpass7-C-*` |
| D jobs | `ci/lookpass7-jobs` | `phone/jobart.js` draws every job and shift: a taxi with its roof sign, a steaming delivery box, a money bag, the JFK taxi, a parcel, a red steering wheel, binoculars, a baguette, a dress, a stack of flyers. Used in the Jobs rows, the waiting strip, the on-the-clock card and the shift rows and chips (`earn/shifts.js`). `phone/ui.js`: a newly opened app starts at its top on every device, not only touch. It scrolls to the focused button only when that button is entirely out of sight. (The "Get back in a car first" bar opened half under the header at 667×375.) | `lookpass7jobs` | `lookpass7-D-*` |
| E lp6 leftovers | `ci/lookpass7-lp6left` | Upright loading: the logo spans ~72 % of the width, with a bigger road and car (`style3d.css`). Name card: the die is a shuffle button inside the name field, so the three ideas share the whole width; upright they sit on one row (`fitIdeas` steps a long name down to 11 px, and only a name that still can't fit wraps the row). Messages › Your stuff upright: one row of four tiles. | `lookpass7lp6` | `lookpass7-E-*` |
| — note | `ci/lookpass7-whatsnew` | ONE note, `lookpass7-car-care` (111 characters). | `whatsnew` | — |

## Left / known

- **G (lookpass6's walking lens by her open car): not changed, by the coordinator's decision.** With her standing at
  the car's side, the lens sits past the car at ~2.2 m, looking down over the open seats. Capping it to just above the
  windshield sinks it into the driveway hedge (half the picture dark green), which is worse. A good fix is a swing off
  the car, but her own lot has no camera swing on purpose (foot `clipCam.noSwing`, camfix's tuned shots). It's recorded
  in `lookpass7-E-bycar-*`.
- affected.js maps B (interiors/fx.js), D (phone + earn) and E (style3d.css) to more files than one machine can run.
  Each was landed on a focused local set: B 9 files, D 16, E 10, and core + platform with C.
- The car-care cards' sideways hug applies only to them (`.cc-card`). The shared buy card (shops/card.js) still fills
  the width for every other shop; that's lookpass4's layout, and many shops have enough tiles to fill it.
- The wash card has one tile. Sideways it now hugs, but it's still a small card.
