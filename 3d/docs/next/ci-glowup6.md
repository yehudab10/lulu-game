# ci/glowup6 — smoother, better looking, better moving (started 2026-12-25)

Rule: faster without losing a picture; a better picture that costs no frame. Numbers: software drawing, LOW, 480 × 222; draws, triangles and MB are exact, ms only compare.

## Where it stands (`scripts/perfplaces.js`, LOW, before anything here)
Rooms are light already: 25–105 draws, 14–127k triangles (Ima's house 168 draws is the most). Towns 111–254 draws, 61–223k triangles (Midwood is the most in draws, Jerusalem in triangles). So the plan is hitches first, then what is seen.

| # | what | why | gain expected |
|---|---|---|---|
| 1 | **People: a head of its own, a face that lives, a walk with the whole body** (`core/people.js`, `lulu/npc.js`, `homes/skinrig.js`) | everybody she talks to turned like a statue from the hips, with a frozen face | every room, every street; no draw, no triangle |
| 2 | First entries that freeze: km 101 (588 ms), Lakewood (441), Midwood (409), Coney (280), the courthouse (191) | the worst frames measured | under ~200 ms |
| 3 | What stays behind: Jerusalem +2.3 MB, shul +1.8, Midwood +1.8 a visit; things worn and carried that nobody frees | long sessions | flat |
| 4 | The start of a race voted in Free Roam | never measured | known, then fixed if it is bad |
| 5 | Work done for nobody each frame, garbage | battery, stutter | measured first |
| 6 | Pictures of the places seen most, ranked, the worst fixed | flat light, missing contact shadows | by eye |
