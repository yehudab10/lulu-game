# ci/polish6 — hand-off (2026-12-16)

The coordinator's POLISH 6: three jobs, one branch each, cut from main (`db535bb`; C from `9684059`); the coordinator lands them after the
pictures. The owner's bar: "everything polished as if it's a real game going to game people who are gonna judge this
harshly in terms of graphics/animation/ui/ux".

| job | what a player sees | where | test | pictures |
|---|---|---|---|---|
| **A · door knock** (`ci/polish6-knock`) | A knock at any front door gets a CLEAN shot: both faces whole, nothing between the lens and a face (a crown's leaves count), no crown filling the foreground. Where no two-shot can be clean (a pine pressed against her at a boxed-in stoop), the camera takes an over-the-shoulder or a SINGLE on the person at the door from just in front of her at their eye level — never an unclean two-shot outdoors | `core/talkcam.js` › `TALK.faceRay` / `fg` / `lensRoom` / `liftsLow` / `single`, `faceScore`, `fgLeaves`, `lensRoom`, `bestOf` (outdoors the rays overrule the colliders' guesses: `SCP.guess`), `ctx.talkcam.shot` | `lookpass2knock` (a seeded draw of 10 doors a town in Midwood + Lakewood + doors 147 and 30, both shapes; judged clean / fallback / bad on the picture as drawn; `P6K_DOORS` / `P6K_SEED` / `P6K_EXTRA` / `P6K_PICS`) + camfix's knock check | `polish6-knock-TALLY-WORST-*`, `polish6-knock-{up,side}{1,2}-BEFORE-AFTER-*` |
| **B · nitro over the welcome sign** (`ci/polish6-nitro`) | Sideways on a phone, NITRO / HONK / CAM are a slim column of 44 px buttons left of the BRAKE pedal, level with the pedals (were stacked above them, over the town's 3D welcome sign as she drove in: up to 44 % of it at 844×390, 63 % at 667×375). The pedals scale with the width (64–92 px) so the cluster stays in the right 30 % band | `style3d.css` (landscape touch `.pedals` grid) | `lookpass2banner` (+ no touch button over the sign or the card; `LP2B_MORE`, `LP2B_TOWN`), hudworst, hudfit | `polish6-nitro-side-BEFORE-AFTER-*`, `polish6-nitro-up-BEFORE-AFTER-*` |
| **C · the driveway pull-off** (`ci/polish6-carcam`) | Driving off from home with the chase lens swung round to the open side (the garage behind her), the car stays whole in the picture while the swing unwinds — the look comes onto the car while the swing is big (it looked 4 m ahead along the swung line: upright the car slid half out, lookpass2carcam red ~3 runs in 4). Unwinding faster was tried and is worse: the lens comes back behind her while the garage still is, and the wall pulls it in close and high | `core/camera.js` › `SWING_AIM`, the chase cam's `ahead` | `lookpass2carcam` (+ the whole car on screen at every 4th frame of the first 2 s of the pull-off; strip `LP2C_PICS` → `pull-8 … pull-32`) | `polish6-carcam-{up,side}-BEFORE-AFTER-*` |

**A's numbers** (44 knocks a build): main — clean 36 · fallback 0 · bad 8; polish6-knock — clean 39 · fallback 5 · bad 0;
the rejected lookpass2-knock build on doors 147 + 30 — clean 2 · bad 2 (door 30 sideways: its high shot, a crown 37 % of
the picture — the new "no leaves in the lens" check fails it, as it fails main).

## Left / found on the way
- **Lakewood door 142 upright** falls back to an over-the-shoulder with a PASSER-BY big in the left foreground (main had a
  two-shot there). The judge doesn't score bystanders; `score()` only ranks a person in the foreground (0.6 / 1.2) —
  making that "unclean" outdoors is the next step if it shows up again.
- **Lakewood door 109 sideways** is clean by the numbers but a dithered crown corner shows top-left (7 % of the picture,
  under the 8 % line). `TALK.fg.max` (6 % of a 6 × 4 grid) is coarse — a finer grid costs rays.
- The fallback single is Lulu's point of view: she isn't in it (camfix's knock check allows it).
- A doorway edge within 35 cm of the middle of a head is the person's own doorway, not a block (at 22 cm, door edges
  behind the hairline were flagged on faces that were plainly clear).
- Sideways, at 667×375 the old cluster already reached 10 px into the clear window (`H.clearWindow`); the new one fits.
