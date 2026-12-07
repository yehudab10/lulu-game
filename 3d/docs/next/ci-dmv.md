# ci/dmv — 🪪 the DMV + licence points (roadmap 53)

## Plan (≤ 15 lines)
1. `features/dmv` → `ctx.dmv`, behind `data.js › SWITCH` (lands OFF, `?dmv=1`; tests `&enable=…dmv`). US-only (`US_ONLY` "dmv"), never Dina / a party.
2. POINTS: camera tickets are READ from `ctx.cameras.tickets()` (mailed or later, not dismissed → 2, school 3) — so power's "lost" ticket loses its points by itself; court convictions (`law:verdict`, not dismissed) add a record per driving charge (`POINTS` table). Each fades after `TUNE.fade` real days.
3. `TUNE.limit` points (11) → SUSPENDED: one DMV letter (a `need` 💬 line), the 📱 licence gets the stamp. It ends at the DMV — or by itself after `TUNE.wait` real days (never a dead end). Getting it back spends the points that did it.
4. Driving HER car herself while suspended, on the highway → now and then a stop (`law.stop`, DRIVING WITH A SUSPENDED LICENCE, its own court lines; the car is never taken). ⚡ AUTO, the coach, the Q, a friend's passenger seat = no stop. buzz's DUI suspension becomes the DMV's while it's live.
5. THE DMV (Midwood, Avenue K block 1,2 south face, a code-built one-storey office): inside on the interiors engine — take a number, NOW SERVING crawls up (the line; sit on a bench), one clerk window that ASKS what she came for (rule 13): reinstate (a fee, never below 0, what she has) → the written test (3 gag questions) → the road test; check my points; a new photo (gag).
6. THE ROAD TEST = the parking challenge: the clerk marks the nearest rest-area course; while a test is booked the box starts a run without the 1,000 unlock and she may drive there; level 1 parked → licence back.
7. 📱 › 💬 pinned row "🪪 Licence": a drawn licence card (photo, points pips, each record + when it fades, the stamp).
8. Test `scripts/tests3d/dmv.js`; FEATURES / ARCHITECTURE / AGENTS rows; land OFF → screenshots → switch ON + one whatsnew note.

## Done
- Landing 1 (switch OFF): all of 1–8 built; test `dmv` green locally (36 checks); pictures looked at (the street, the waiting room, the 📱 card).

- Landing 1 on main (e3ccd7c3, OFF) + the sw.json key fix (70073400); landing 2 = the switch ON + one whatsnew note.

## Left
- Later ideas (not built): a DMV in Lakewood too; in-town stops by the precinct's patrols.
