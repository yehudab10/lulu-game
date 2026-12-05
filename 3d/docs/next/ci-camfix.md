# ci/camfix — the camera in a new player's first two minutes (2026-12-05)

Landed on main: 1 the door shot (999f5e60) · 2 never a see-through ghost Lulu in a room (4b142cdb) · 3 + 4 the talk shot
at a door + the hotel desk (this landing). Test `camfix` (sections: car, room, hotel, knock, desk — `CAMFIX_ONLY=`;
`CAMFIX_TAG=before|after` writes pictures to `3d/docs/qa/camfix-*`; `CAMFIX_Q=&roomy=0` / `&talkblock=0` = old behaviour).

## Left (≤ 10 lines)
- Hotel desk upright: both in frame, but it's an over-the-shoulder with the back of Lulu's head big on the left
  (`camfix-after-desk-up`). The two-shot candidates lose to the long counter; worth a desk-end angle in `TALK.anglesPort`.
- A doorstep boxed in by a pine 0.9 m from the step (Midwood, house #30 in the test): no talk-shot candidate fits, the play
  camera stays and the crown is cut round the pair — readable, not pretty. Porch posts / stoop walls aren't colliders, so
  `lineBlock` can't see them (only the rays on the best 6 candidates do).
- Ima's house: the very first frame at the front door looks down a little (the lens rises because the door wall is close).
- The room swing only acts when the lens would be really close (≤ the old ghost distance); roomcam's kitchen needs Ima in
  view, so don't widen that trigger without running `roomcam`.
- Big halls upright (casino floor, lobby) read ~17 % of the picture; the plane's cabin sideways ~50 %.
- Not mine, seen: on foot in town some free-camera shots frame her ~55 % with her feet cut (facades-after-avem-foot-golden).
