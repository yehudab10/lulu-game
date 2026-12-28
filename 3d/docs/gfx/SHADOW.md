# 🌘 The sun's shadow, read by the chip (`ci/gfx-shadow`, 2026-12-27)

**What changes for a player: nothing to see, a lighter frame on MEDIUM and HIGH.** No setting, no pop-up. `?shadow=old` = the way it was.

## What it is
Taking a MEDIUM street frame apart showed where the shadow's cost lies. Drawing it is cheap (not drawing it at all: 3 % less). **Reading it is dear:** three r170 looks 16 times and compares by hand for every pixel that could lie in a shadow. A phone's chip can do that compare itself, four spots in one read.
`3d/js/core/shadowread.js` leaves the shadow pass as it is, keeps its result as a depth picture, and reads it four times, weighted so that the sum is the old one exactly. Newer versions of three.js read shadows this way too.

This replaces the plan of the study (a shadow drawn once and kept, a second small one for things that move). The shadow is still drawn every frame, by the same casters, so there's **no redraw to jolt, nothing that floats, and no special case** for bridges, tunnels, rooms, night or the sun moving.

## Numbers
Software drawing on a computer, two pages at the same spot, taking turns, 7 rounds. **Only the ratio says something. No phone has been measured.**

| place | MEDIUM: today → new | HIGH |
|---|---|---|
| shopping street | **× 0.80** (0.77–0.81) | |
| Ocean Parkway, trees | **× 0.82** (0.82–0.84) | **× 0.79** (0.78–0.81) |
| Jerusalem | **× 0.82** (0.78–0.92) | |
| home | **× 0.70** (0.69–0.71) | |
| Manhattan | **× 0.86** (0.84–0.87) | |
| highway | **× 0.86** (0.84–0.87) | **× 0.86** (0.86–0.88) |
| under the train bridge | **× 0.87** (0.85–0.88) | |

The aim was 0.85 or less. Streets and rooms are under it; Manhattan, the highway and the bridge are a hair over, because more of their picture is sky and things that take no shadow.

Whole frames, the game running (240 in a row; the middle one / the 95th of 100 / the worst):

| MEDIUM | today | new |
|---|---|---|
| highway, driving | 109 / 151 / 345 ms | 95 / 143 / 328 ms |
| Manhattan, driving | 155 / 203 / 426 ms | 131 / 191 / 367 ms |
| shopping street, on foot | 138 / 151 / 172 ms | 114 / 126 / 144 ms |

No frame got longer in any of the three columns.

**LOW: untouched.** It has no shadow picture.
Memory: about the same. The pass always had a depth picture beside its colors; now it's one that can be read (4 bytes a dot), given back with the rest.

## Pictures, today | new
`shadow/town.jpg`: shopping street, night, golden hour, sunset, Jerusalem · `shadow/road.jpg`: highway, train bridge, exit ramp, tunnel, Manhattan. Also compared: rain, snow, home, bank, Lakewood. What differs is traffic, people and coins, never a shadow.

## Sure of
- The soft edge is the old one: asked at 16,384 spots over a wavy edge, 0 of 255 apart (test `shadowread`).
- No shadow goes missing when the copies out of view are left out; a room gives its picture back; the level changed and changed back leaves one picture (`shadowread`, `shadowread2`); two lost graphics contexts (`contextback`).
- Somebody who holds the shadows still before any were drawn (the view out of Reb Zev's rocket) gets none, as before.
- The moon has shadows of its own and isn't touched. Story Mode has its own page and its own shadows, and isn't touched.
- If three.js is ever updated and its text is another one, nothing is changed and today's way stays.

## Tests run
Green: shadowread, shadowread2, gfx, gfxstep, contextback, contextback2, instcull, shadowpeople, smooth, roomperf, perf, core, platform, looktest, roomlight, nightlight, storydoor, spacelift, spacewalk, luluperf (alone; it failed once on a crowded machine: it compares times). `spacecrook` was stopped halfway, 69 checks green. Also started once from a pack made on the side: the pack uses the new shadow. **Not run:** the full suite. `app.js` is touched, so one full run or the nightly one should follow.

## Not known
- One thing seen that isn't the shadow's: in two runs, rain and snow at noon in Midwood came out nearly black, with today's shadow as with the new one. Six later tries were normal, the light's numbers too. Cause not found.
- What it saves on a real phone. `lab/phone.html` › **Street shadow** answers it in a minute: today's way, the new way, and no shadow at all, one table.

# 📱 The page for a phone: `lab/phone.html`
Address: `/3d/docs/gfx/lab/phone.html`. Three buttons: **Story, light phone · Story, good phone · Street shadow**. About a minute each, then a photo of the table.
Hidden: no link leads there, `noindex`, not in the app, not in the pack. It reads and writes no save and never starts the game. It has its own copy of the look's code and models (4.9 MB, `lab/look`, `lab/assets`), so work on Story Mode can't break it. Once the phone has been read, delete the folder `lab/`.
