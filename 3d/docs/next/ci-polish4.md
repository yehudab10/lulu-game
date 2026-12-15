# ci/polish4 — hand-off (2026-12-15, in progress)

Coordinator's POLISH 4. Each piece lands alone, after the coordinator's GO on before / after pictures (upright 390×844
and sideways 844×390) in `3d/docs/qa/polish4-*`, cut from main as `ci/polish4-<name>`; the coordinator lands it.

## Job 1 — the room camera: near the lens / behind the pair (GO given; cut as `ci/polish4-job1`, 2302c20)

| what a player sees | where | pictures |
|---|---|---|
| A furniture piece that fills a share of the picture right at the lens fades out whole (the open door at her shelf at Ima's, City Hall's entrance door, the bank's desk + stanchion) | `features/interiors/engine.js` › `NEARFADE`, `nearLens()`, `pieceOf()`, `nearDebug()`; `?nearfade=0` | `polish4-r2-*`, `polish4-sheet4-*` |
| The room two-shot doesn't pick a bearing with a narrow tall thing or a bystander right behind a head (ranks only) | `core/talkcam.js` › `TALKBG`, `bgScore()`; `ctx.talkcam.bgNow()` / `repick()`; `?talkbg=0` | `polish4-pb-*`, `polish4-pc-*` |

Test `scripts/tests3d/polish4cam.js` (`POLISH4_PICS=1`, `POLISH4_SHEET=<seed>`).

## Job 2 — the look pass → the coordinator's groups (built on `ci/polish4`, each waiting for its GO)

Contact sheets of the look pass: `3d/docs/qa/polish4-look-*`.

| group | what changed | where | pictures |
|---|---|---|---|
| A · the Kollege way in | walked into at the LIBRARY's front doors (its door swings), the gate keeps a ✋; the quad is her ground to the steps (foot's far fence stood ~50 m off Avenue J); inside she comes in beside the Registrar looking up the rows (the Lab out of the first frame); every room: no "Leave" prompt until she has stepped in (✋ still works), the first-time toast waits for the room's title; the graduation on the library steps | `town/landmarks.js` (`collegeDoor`, `quad`), `town/build.js` (DOOR_KEYS), `town/index.js` (free area), `storefronts/index.js` (a landmark's door + gate), `kollege/room.js` (door, `inYaw`), `interiors/engine.js` (`hush`), `earn/index.js`, `kollege/grad.js` + `index.js` | `polish4-A-wayin-*` |
| B · the class camera | ONE framing in `kollege/klass.js`: subjects + the speaker, the preset or a ring of eyes round them, scored (all in the free picture, nobody at the lens / cut by the edge / across a face, the speaker turned to it, slides square-on, her off the graph); people measured in the room's own metres (the hall is hosted in the town); only the class's own shots (`SOLVED`) — the BT/BCBA shots keep their presets; the room's people fade from the class eye (`rt.lensAt`); bigger bubbles | `kollege/klass.js` (`FRAME`, `solve`, `badness`, `subjects`, `SOLVED`), `interiors/engine.js` (`fadePeople` › `lensAt`) | `polish4-B-class-*` |
| C · the nursing practical | Mrs. Pollak walks over; a dial close-up while she pumps; the reading on its own plate; hoses cuff → dial and cuff → a drawn bulb that squeezes | `kollege/klass.js` (`dial` shot, `pumpBulb`, `tickHoses`), `kollege/room.js` (`AT.pollak`, `drawDial`) | `polish4-C-nursing-*` |
| D · night court | the seat + bar shots from over the bench's front edge, the bailiff medium with small z's, a light over the aisle; the clerk's paper box folded away + a drawn monitor beside her | `careers/nightcourt.js`, `places/lobby.js` (`clerkDesk`) | `polish4-D-nightcourt-*` |
| E · BT poster + clipboard | the catalogue on the Registrar's wall, children's drawings by the Lab; the clipboard a centred card over a soft dim, fewer bigger lines | `kollege/room.js`, `careers/session.js` (`drawClip`, `placeClip`, `clip`) | `polish4-E-*` |
| F · BCBA | the phone a medium shot, the insurance lines one line each; the debrief under the chips upright | `careers/bcbawork.js`, `roles/bcba.js`, `session.js` | `polish4-F-*` |
| G · counter, Tuli, emoji | a real Registrar's counter; Tuli broader + a bigger head; emoji in the careers menus were already drawn (core/dialog.js turns a leading emoji into the icon set or hides it) | `kollege/room.js`, `session.js`, `bcbawork.js` | `polish4-G-*` |
| H · semDorm + City Hall | (checking: the sheet's #07 / #08 were random headings, not the rooms' first frames) | | |

## Left
- The coordinator's GO for A, then each group cut from main in order; one What's New note for the whole of polish4 at the end.
- Later (coordinator): benches + partitions in the Kollege (10), item 24's pictures, item 25 (the toast in the lobby).
- She walks through the library's 0.5 m steps (no step-up); the opening "room" class shot is now from the side.
