# 🚇 The Q to Manhattan (`ci/qtrain`, roadmap 84) — hand-over

What it is: FEATURES.md › qtrain · how: ARCHITECTURE › The Q past the last station. Switch `3d/js/features/qtrain/data.js` ON
(`?qtrain=0` off). Built on `ci/coney`, so Coney Island's code comes with it; its own switch stays OFF and is not this branch's.
Look: ▶ PLAY, Avenue J station — or `__lulu3d.ctx.qtrain.go()` / `goHome()` in the console. Pictures: `3d/docs/qa/qtrain-*.jpg`
(`QT_SHOTS=1 [QT_UPRIGHT=1] [QT_ONLY=<regex>] SMOKE3D_ONLY=qtrainlook`).

## Decided
- **Where:** Broadway's east sidewalk, 45 m north of Gelt St, between two lamps: a bin ahead of her, not a lamp post in her face.
- **The Q runs on Shabbos / Yom Tov** as every other Q in the game does.
- **Chased = no ride** (either way, and no "stay on"). Coney's table has no such line: a line `chased` in `coney/data.js › SAY` gives it one.
- When both Qs stand at Avenue J together (53 s of an hour), the ✋ there is the one to Manhattan.

## Speed (this machine, software WebGL, on foot on Broadway, the same frame with and without the entrance, medians of 24 alternated pairs, LOW)
Right behind it 74.1 ms against 72.2 · walking past 72.0 against 70.3 · 30 m off 77.6 against 78.0. Since then its frame uses the cheaper
material on LOW. 5 draws, 2.6k triangles. Not measured on a real phone.

## The next stop (roadmap 85, Times Square-ish)
Add a row to `data.js › STOPS` (its header says what each field is) with `time` (s from Broadway · Gelt St), lines for the leg if wanted,
and `stair: { x, z, h }`: 1.9 m × 5.5 m of kerb-side pavement, clear of lamps, doors and carts. `qtrainstops` shows it working with a made-up
one. The boards on the railings say "to BROOKLYN" at every stop; the car's sign names the last stop.

## Left
Nothing known.
