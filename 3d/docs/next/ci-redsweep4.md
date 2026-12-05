# ci/redsweep4 — left list (2026-12-05)

Full suite run 47486830250 (c909db9d). Landed on main:

| test | GAME / TEST | cause → fix | commit |
|---|---|---|---|
| sweepplaces2 lakewood-court | TEST | the sweep pressed ✕ twice per line; Shloime's baby lines are short since showit, so the 2nd ✕ re-pressed the bench ✋ for ever → 2nd ✕ only while the same line is up (`scripts/lib/sweepplaces.js`). A player is never stuck. | 293e2c4 |
| arrestfix reload | TEST | mashing ✕ while the cell menu loads after a reload hit its focused 🏃 Escape (CI race) → waits for the menu | 293e2c4 |
| cardoorsmp | GAME | her door code 8 lasts ~½ s and fell between two 5-a-second sends → sent at once (`multiplayer/net.js` `flush`, index.js); B pinned to MEDIUM | 19f5b28 |
| houseswalk | GAME | a roaming resident could park on a usable's ✋ (Zeidy on the bookcase) → `homes/house.js` `roamPoint` keeps ≥ 0.9 m clear | 19f5b28 |
| fuel home charger | TEST | the new locals' price (own a home in Midwood) takes 20 off the 1,500 | 19f5b28 |
| unstuck flat frame | TEST | Lulu plainly visible on a snow-white stretch; the 35-point grid missed her → `qawatch.js` also samples her spot on foot | 68da70b |
| lanes ≤ 45 draws | GAME | features/alive's auto ceiling fan was 6 meshes → one spinning mesh (vertex colours) | 44a63b9 |
| multiplayer daily score | TEST | relay takes one score / 10 s; on the fast clock the 4321 came inside the gap → 429 → test waits out the gap | 1822600 |
| roomuse walk-off glide | TEST | camera step measured between two async reads (2–4 game frames apart on a busy machine) → per game frame | see git log |

Re-measured, already green on main: `seasons` (decorated Lakewood 111.7k ≤ 115k), `qafriends` (hop-out).

## Left / seen, not mine
- `roomuse`: 🏥 urgent care "cooler blocked: Dress_reception" and 🍕 "gumball in the lens: eater" — flaky framing after roomdress's set-dressing / talkcam (room camera owners).
- `sweepcamera`: the storefront shop's new "Baked" shelf block (7.4×2.3×0.5 at 3.2,2.3,2.5) between the room camera and her in a corner (roomdress 7314e9e).
- `sweepplaces` / `sweepplaces2`: city hall "jump glitch / facing out" (talkcam).
- unstuck's CI picture: a whitewashed empty stretch in winter with the far hills in the sky's tone — worth an art look (worldlook2), not a camera bug.
- `earnrate`: skipped (redsweep2 added diagnostics; passes locally).

## Round 2 (coordinator, 09:13)
- `sweepcamera` lakewood house "facing bubbe" — GAME, c9162da: `Room.liftClear` (interiors/engine.js) — after the rig, the line from her
  chest to the lens; the room's shell on it → the lens comes down to the first clear height (quarter steps toward head height),
  else in along that line to 0.3 m her side. Gate green: sweepcamera (all parts), roomcam, talkcam, roomuse, sweepplaces 1–3.
  Tried first and dropped: a 0.25 m margin behind the lens (lowered pizza / bakery / lanes corners to her head → "not seen").
- `roomuse` urgent-care "Dress_reception" / pizza "eater in the lens" — TEST, 264ba42: read 8 frames after the shot settles
  (the fades take ~4 frames). Didn't reproduce in 5 local runs; the reasoning is the fade rates.
- seen, not mine: sweepplaces "midwood-realty ✋ board: dialog doesn't fit — option cut: ✖ Never mind" (dialog layout).

## Round 3 (full suite #3, 09:13)
- `qa27` Hatzalah corner — GAME a50d5e9: roomdress's 3 m furniture patches (roadrooms.js) read as the room's shell by size
  (never faded) → marked `fadeOk`. Any other big furniture bake needs the same.
- `streets` tv-1080 SCORE × 💥 Damage — GAME e3480f6: `H.refit()` on resize + applySettings (the keep-clear pass ran every 0.2 s only).
- `phoneui` "drives" — TEST 0465ede: the run can start on foot; the setup puts her in the car.
- `qa9` "camera moved 16.5 m in one frame" (f1829, Lakewood, after leaving the bank in realestate's flow) — NOT reproduced
  (3/3 green locally). Left open: watch for it in the next full run.
