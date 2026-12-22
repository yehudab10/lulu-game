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
LOW noon 102.5 / 111.3 ms · LOW night 98.3 / 93.7 · MEDIUM night 152 / 160 · MEDIUM night in the rain 231 / 226 (a slower hour of the machine). About 85 draws against 95. Not measured on a real phone.

## Left
The traffic that's annoying to drive in · the costume hustlers · the extras (her face on a screen, sitting on the steps, the man with the CDs…).
