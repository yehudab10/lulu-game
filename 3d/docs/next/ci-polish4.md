# ci/polish4 — hand-off (2026-12-15)

Coordinator's POLISH 4. Every piece landed alone, after the coordinator's GO on before / after pictures (upright
390×844 and sideways 844×390) in `3d/docs/qa/polish4-*`, cut from main as `ci/polish4-<name>`; the coordinator landed it.
One What's New note for all of it (`polish4-kollege-up-close`).

## Job 1 — the room camera: near the lens / behind the pair (landed: `ci/polish4-job1`)

| what a player sees | where | pictures |
|---|---|---|
| A furniture piece that fills a share of the picture right at the lens fades out whole (the open door at her shelf at Ima's, City Hall's entrance door, the bank's desk + stanchion) | `features/interiors/engine.js` › `NEARFADE`, `nearLens()`, `pieceOf()`, `nearDebug()`; `?nearfade=0` | `polish4-r2-*`, `polish4-sheet4-*` |
| The room two-shot doesn't pick a bearing with a narrow tall thing or a bystander right behind a head (ranks only) | `core/talkcam.js` › `TALKBG`, `bgScore()`; `ctx.talkcam.bgNow()` / `repick()`; `?talkbg=0` | `polish4-pb-*`, `polish4-pc-*` |

Test `scripts/tests3d/polish4cam.js` (`POLISH4_PICS=1`, `POLISH4_SHEET=<seed>`, `POLISH4_ENTRY=1`).

## Job 2 — the look pass → the coordinator's groups (all landed)

Contact sheets of the look pass: `3d/docs/qa/polish4-look-*`.

| group | what changed | where | pictures |
|---|---|---|---|
| A · the Kollege way in | walked into at the LIBRARY's front doors (its door swings), the gate keeps a ✋; the quad is her ground to the steps; inside she comes in beside the Registrar looking up the rows; every room: no "Leave" prompt until she has stepped in (✋ still works, `hush`); the first-time toast waits for the room's title; the graduation on the library steps | `town/landmarks.js` (`collegeDoor`, `quad`), `town/build.js`, `town/index.js`, `storefronts/index.js`, `kollege/room.js`, `interiors/engine.js` (`hush`), `earn/index.js`, `kollege/grad.js` + `index.js` | `polish4-A-*` |
| B · the class camera | ONE framing in `kollege/klass.js`: subjects + the speaker, the preset or a ring of eyes round them, scored; only the class's own shots (`SOLVED`); the opening shot on its preset; on his slide to her he steps down to the front of her row (`TALK_AT`) for a hand-placed two-shot (`talk`), a classmate between fades | `kollege/klass.js` (`FRAME`, `solve`, `badness`, `subjects`, `SOLVED`, `talk`), `interiors/engine.js` (`fadePeople` › `lensAt`) | `polish4-B-class-*` |
| C · the nursing practical | Mrs. Pollak walks over; a dial close-up while she pumps; the reading on its own plate; hoses cuff → dial and cuff → a drawn bulb that squeezes; the chart shot holds the dial whole | `kollege/klass.js` (`dial`, `pumpBulb`, `tickHoses`), `kollege/room.js` (`AT.pollak`, `drawDial`) | `polish4-C-*` |
| D · night court | night outside, warm lamp-light inside (brass pendants measured onto the courtroom's ceiling, light over the well + the bar); the walk-in toward a low lens in the well (`aisle`); the seat + bar shots over the bench's front edge, upright the approach from its gavel side; the bailiff medium with small z's; the clerk's paper box folded away + a drawn monitor | `careers/nightcourt.js` (`pendants`, `SHOTS`), `places/lobby.js` (`clerkDesk`) | `polish4-D-nightcourt-*` |
| E · BT poster + clipboard | the catalogue on the Registrar's wall, children's drawings behind the family; the clipboard a centred card, fewer bigger lines, her hand shrinks to fit its lines (`penNote`), the tick by the heading (`tickMark`) | `kollege/room.js`, `careers/session.js` | `polish4-E-*` |
| F · BCBA | the phone a medium shot (closer sideways), the phone drawn at her ear, the insurance lines one line each; the plan's goal fits the paper | `careers/bcbawork.js`, `roles/bcba.js`, `session.js` | `polish4-F-*` |
| G · counter, Tuli, sign | a real Registrar's counter; its sign whole + clear of the 📱 button; upright she comes in turned toward it (`AT.inYawUp`); Tuli a five-year-old (`kidBuild`); the one-time first walk inside says "on foot" (it said "into a shop" at the Kollege) | `kollege/room.js`, `session.js`, `earn/data.js` | `polish4-G-*` |
| H · City Hall + the dorm | City Hall: she starts two steps in (at the door the camera looked straight down on her head), no prompt on arrival; the dorm upright starts turned into the room | `cityhall/lobby.js`, `sem/rooms.js` | `polish4-H-entry.jpg` |

## Left
- From the coordinator's list, later: benches + partitions in the Kollege (item 10), item 24's pictures, item 25 (the toast in the lobby).
- She walks through the library's 0.5 m steps (no step-up).
- The dorm's upright first frame has a corridor post in the middle (the room reads past it).
- `polish4look.js` (the Kollege walk-in / class picture rig) stays off main by agreement.
