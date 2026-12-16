# ci/polish5 — hand-off (2026-12-16)

The coordinator's POLISH 5: three small jobs, one branch each, cut from origin/main 062d048. Pictures are labelled
before | after contact sheets in `3d/docs/qa/polish5-*`. The raw shots are not committed: rebuild them with the tests' `*_SHOTS` / `CAMFIX_TAG`.

## A · the door talk camera (ci/polish1's door shot): DROPPED, not clearly better
`ci/polish5-doorcam` (PARKED; don't land it) has ci/polish1's `doorShot` ported onto today's `core/talkcam.js` behind
`DOOR.on` (`?doorshot=0` turns it off). camfix gained two options: `CAMFIX_TOWN=<id>` (another town's doors) and
`CAMFIX_DOORSHOT=0|1` (the same build shoots both sides of a sheet).
Run: `CAMFIX_ONLY=knock CAMFIX_DOORS=5150 CAMFIX_TOWN=midwood|lakewood CAMFIX_DOORSHOT=0|1 CAMFIX_TAG=…`, 12 random doors per town, both shapes.
- **Midwood** (`polish5-doors-midwood-{sideways,upright}.jpg`): most doors look the same. Sideways **#90** is better (today's
  shot has a post + railing in front). Sideways **#41** is worse: a tree crown sits right at the lens, top right. Upright, #90 is
  better again, but **#146** and **#2** cut Lulu at the right edge (today's camera keeps her whole).
- **Lakewood** (`polish5-doors-lakewood-*`): the door shot hardly ever fires (few people stand ≥ 0.3 m up on a stoop), so it is
  nearly identical. **#55** changes, but it isn't better.
- camfix's cover numbers are 0 / 0 on all 48 shots in **both** builds. Today's camera is already clean on random doors.
Verdict: better on one door, worse on three, so it doesn't pass "at least as good on random doors". Nothing touched
camfix's DOOR KNOCK #30 stoop case (lookpass2's).

## B · the "?" bubble / the tail at a screen corner — `ci/polish5-bubble`
A world speech bubble kept on screen at a corner or edge (or slid off the HUD) sat BESIDE its speaker, but its tail
stayed in the middle of the bubble, pointing at nobody (90–120 px off). The jail guard's little "❓" (law bubble) was
also pushed a fixed 90 px in from the edge.
- `hud.js › tailShift(dx, hw)`: the tail slides along the bubble's edge toward the speaker, but never past the rounded
  corners (24 px). Used by `foot/bubbles.js` (on foot), `law/ui.js` (cops, court, jail) and `roadevents/common.js`.
- `law/ui.js`: the bubble is clamped by its OWN half-width, and when it's pushed below its speaker the tail points up
  (`.law-bubble.under`, like foot's `.fbub.under`).
- `foot/bubbles.js`: a bubble's size is re-measured twice a second. The first-frame size can be stale, and the tail's
  reach is measured from it.
- Test `bubbletail` (fast clock, ~2 min): 6 speaker spots (corners + edges) × foot / ❓ / a long law line × both shapes.
  Main fails 36 of its checks; the branch passes all of them. Sheets: `polish5-bubble-sheet-{sideways,upright}.jpg` (a pink ring marks the speaker).

## C · the wrong address's draw calls — `ci/polish5-wadraws`
`cityhall/wrongaddress.js`: the whole scene is now **one SkinnedMesh on one atlas material**. That covers the 5 protesters, their
signs, the counter-protest's two people, its table + banner, and Bubbe. Each sign's face (and the banner) is a cell of one
1024² canvas, with a white patch for everything else. Each person's moving parts reuse the crowd rigs' baked parts
(`homes/rig.js` › `Rig`, now templates only: never drawn) as bones, posed with the same maths (`poseBone` = `Rig.pose`).
A person gone for lunch / a hidden sign folds its bones to zero.
- Test `wadraws` (`fast: false`): (calls with the scene) − (calls without it), same frame, at collegelook's `avenue2`
  view, from the road, and close up, both shapes. **Main: 43–46. Branch: ≤ 1.** Sheets:
  `polish5-wa-sheet-{sideways,upright}.jpg`, `polish5-wa-sheet-signs-zoom.jpg` (top main, bottom branch: same signs, same text).
- **Probably part of collegelook's flaky `avenue2` budget (§7 FLAKY):** the protest is IN that view, worth ~45 calls on a
  day it's on. A good part of the 170 ↔ 300 swing could be the parody day / hour. Worth re-checking once this lands.

## Tests
- C (`ci/polish5-wadraws`): `wadraws`, core, platform, cityhall5 green locally. On CI (the 3D full suite on the branch), core, platform, wadraws,
  cityhall 1–5, collegelook, homes, town and midwood are green. midwood was red once (a parked van 87 m away not shown) and green on the re-run; main
  is green there too. crowdskin's first run failed to install on the CI machine; it's re-running.
- B (`ci/polish5-bubble`): `bubbletail`, core, platform, hudfit green locally. On CI, bubbletail, core, platform, hudfit, foot, law,
  roadevents, exitsign, calm, showit, artpass, sweepphone, lookpassprompt, cardoors, courts, hudworst, banter, qalaw and footbounds are green.
  `exitsign` is flaky ("JFK ahead … the landside built" timing out): it was red once on the branch, and it's red on plain main too.
- No What's New note: neither change is something a player would notice as news.
