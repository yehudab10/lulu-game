# ci/polish4 — hand-off (2026-12-15, in progress)

Coordinator's POLISH 4: two jobs. Each lands alone, after the coordinator's GO on before / after pictures (upright 390×844
and sideways 844×390) in `3d/docs/qa/polish4-*`.

## Job 1 — the room camera and what's near the lens / behind the pair (WAITING FOR GO)

| what a player sees | where | pictures |
|---|---|---|
| A furniture piece that fills a share of the picture right at the lens fades out whole (the open door at her shelf at Ima's, the open entrance door in City Hall, the bank's desk + stanchion) — the way the street thins a tree's crown at the lens | `features/interiors/engine.js` › `NEARFADE`, `nearLens()`, `pieceOf()`, `nearDebug()`; `?nearfade=0` = before | `polish4-r2-*`, `polish4-sheet4-*` (12 random room shots, seed 4) |
| The room two-shot doesn't pick a bearing with a narrow tall thing (the dorm's closet) or a bystander just behind a head. It only RANKS candidates (`c.bg`); clean / unclean is still judged on the shot's own score | `core/talkcam.js` › `TALKBG`, `bgScore()`, `pastOf()`; `ctx.talkcam.bgNow()` / `repick()` / `TALKBG` for tests; `?talkbg=0` = before | `polish4-pb-*`, `polish4-pc-*` |

Rules NEARFADE keeps: rays a 9×7 grid every 3 fade ticks; a piece = the highest ancestor still ≤ 1.6 m radius (a
wardrobe's doors + what hangs inside fade with it); only the FIRST thing a ray meets counts; ≥ 4 % of the rays to start, ≥
2.5 % to stay; nearer than 2.6 m and 0.7 m nearer than her; never the shell / a wall slab (a narrow door-sized slab is
fine); never a piece within 0.4 m of her or of whoever she's talking to / facing; people are never room meshes.

Why the dorm closet isn't faded: it stands BEHIND the pair and is baked into the dorm's one merged mesh
(`abroad/kit.js › bake`) — nothing can single it out; the fix is choosing the bearing (TALKBG).

Test: `scripts/tests3d/polish4cam.js` (`POLISH4_PICS=1` → the before | after pictures, the switch flipped live;
`POLISH4_SHEET=<seed>` → 12 random room shots, both halves of a pair at the same moment). Contact sheets were made with a
small PIL script (before | after side by side).

## Job 2 — the look pass (the list is with the coordinator; NOTHING FIXED until their pick)

Contact sheets: `3d/docs/qa/polish4-look-{kollege,kollege-outside,bt,bcba,nursing,nightcourt}-{844x390,390x844}.jpg`.
The numbered list (25 items) is in the message to the coordinator; the big ones: the Kollege's "door" is the campus gate
(she's cut into the classroom halfway down the lawn), the first frame inside is the Learning Lab's baby gate + mat at
the lens, the professor isn't in the shot while he talks, the nursing practical is filmed from far away (the cuff and the
dial never close), the judge's view is half empty bench top, the BT catalogue poster's text runs through the parents'
heads, the clipboard comes up over Mrs. Adler's head.

## Left
- Job 1: the coordinator's GO, then `ci/polish4-job1` cut from main.
- Job 2: the coordinator's pick, then the fixes, each with pictures.
