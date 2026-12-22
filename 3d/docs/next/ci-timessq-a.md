# 🌃 Times Square-ish, the place (`ci/timessq`, roadmap 85 A) — hand-over

What it is: FEATURES.md › timessq · how: ARCHITECTURE › Times Square-ish · the plan: `ci-timessq.md`. Switch `3d/js/features/timessq/data.js › SWITCH`.
Look: drive up Broadway past Canal St, or the Q, or `__lulu3d.ctx.manhattan.debug.go({ x: -78, z: 222, h: 0 })` in the console; the ball: `__lulu3d.ctx.timessq.debug.ball.at(Date.UTC(2027, 0, 1, 5) - 15000)`.
Pictures: `3d/docs/qa/timessq-*.jpg` (`TS_SHOTS=1 [TS_UPRIGHT=1] [TS_ONLY=<regex>] [TS_TIER=low|medium|high] SMOKE3D_ONLY=timessqlook`).

## For ci/adspend and ci/broadway
- Screens: `ctx.timessq.screens() / show(id, ad) / release(id) / ads()`; the shape of an ad is `data.js › ADS`, its drawing one of `art.js › ART` (add yours there). Call `show` any time, also when she isn't in Manhattan.
- The theater: `ctx.timessq.theater` = the Schmaltz's front (town-local metres, the way out of its door). The marquee's words are painted in `place.js › PAINT.marquee`. The half-price booth is in the back of the red steps, facing Canal St.
- One more thing on the square: `state.js › addPiece`.

## Decided
- **The bow-tie:** the avenue is slanted 27° so the plaza is wide where she comes in (38 m between the walks) and the two walls meet the eye at the waist; the tower stands behind the crossing, so its screens and the ball face the plaza.
- **The red steps look north**, up the square at the tower and the ball. (The real ones look away from it.)
- **The ball is up all year**; it glimmers at night.
- **A Friday December 31** (2027, 2032): it drops the next midnight, Motzei Shabbos. Until then the screens say Good Shabbos.
- **Dark at midnight:** the game's day is half an hour long, so at the real midnight its sky may say noon. From 15 minutes before to 15 after, the sky over the square is night for whoever stands in it; her own day goes on underneath.
- **One line in 📱** from ten in the morning of the day: when it drops, in her own time zone. No pop-up.
- The crowd steps aside for her instead of blocking her.
- MEDIUM mirrors the screens in the ground only when it's wet; HIGH always at night; LOW never.

## Speed (this machine, software WebGL, on foot, 4 alternated pairs of 2 places, medians: the square / Gelt Street)
LOW noon 102.5 / 111.3 ms · LOW night 79 / 96 and 79 / 103 (two runs, after the paving + walls are drawn first; before that it was 11–15 % slower) · MEDIUM night 152 / 160 · MEDIUM night in the rain 231 / 226 (a slower hour of the machine). About 85 draws against 95. Not measured on a real phone.

## Left, in order (nothing of it is started)
0. The switch is ON (2026-12-22). What follows is `ci/timessq2`'s.
   Test pages still follow `&enable=…timessq…`, so other tests don't see the square; `enable=all` alone doesn't turn Manhattan on either (add `&manhattan=1&timessq=1`, as `timessqleaks` does).
1. **The traffic that's annoying.** What the code offers (`features/town/cars.js`, read, not changed):
   - town drivers cruise at 8.5–12 m/s; `C.slow` (a Set of street ids) caps them at 4.5, but for a WHOLE street, and Broadway runs on to the park. A small additive hook in `drive()` (a feature's "how fast here" by along) is the clean way.
   - `spawnHazard(street, along, d)` = a van standing in the lane, jackable: the double-parked ones. `ctx.town.addDriver` = a driver of our own (`T.own`, never respawned): the tour bus that stops, the pedicabs.
   - `boxBusy()` already keeps drivers out of a taken crossing; "don't block the box" is about HER: standing still in the crossing at (−80, 330) with the agent near. Look for how `features/parking` / `cameras` write a ticket before making a new kind.
   - the crowd here is drawn only (`crowd.js`): it walks the pavements and the Canal St zebra. People who cross anywhere need drivers + her car to know them (`cars.js › OW.list` is what drivers brake for).
   - always a way through: keep one lane open at every hazard; a test should drive her round the loop (Broadway → Forty-Nu St → the avenue → Canal St) with everything on; `ctx.unstuck` finds normal spots by itself.
2. **The costume hustlers** (our own characters, small coins, a sink; none on Shabbos, never bother a child), then her turn in the costume (earn's slope).
3. **The extras**, best first in the plan: her face on a screen (Coney's photo code; `screens.js` would need one free cell), sitting on the steps (`useit` seats: `layout.js › STEPS`), the booth, the man with the CDs, the souvenirs…

## Not checked
A real phone (rain at night is the one to try) · how the sounds SOUND (`sfx.js`: tests are silent) ·
`qtrainfriends`, `qtraintouch*`, `qtrainleaks` and the rest of the close set with the new stop · on LOW, people past ~15 m are homes' armless figures.

## Good to know
- Quick looks: a page that imports `place.js` + `screens.js` + `glow.js` alone draws the square in 2 s; they need nothing of the game but `ctx` (buildPlace, buildScreens → `work()` until true → `set`, buildGlow → `colors`).
- Time things only with nothing else running: two test runs side by side moved the numbers by 20–40 %.
- With the square on, the Q has two Manhattan stops, so the ✋ at Broadway · Gelt St says "RIDE THE Q" and asks which way. `qtrain.js` expects the one-stop words; it runs with the square off. `timessqtrain` + `qtrainstops` cover the rest.
