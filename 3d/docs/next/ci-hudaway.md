# ci/hudaway — things on the screen she can put away + the 2× coins bar (2026-12-06)

The owner: "the pop ups on the screen … the player may not want to do imas list or xyz yet it's there on the screen and
seems impossible to remove. Also when hitting a person and getting 2x coins, that bar can overlap twice and it could also
remain even after entering a building bug".

Plan
1. 2× bar: reproduce in a test (`passbar`), fix the cause (roadevents/index.js looked its chip up in `#re-badges`, but the
   objective line moves a registered chip out of its slot → a second bar each time, the first frozen and never removed).
2. Its timer: the riders get out with her (`foot:start` already dropped them) → the window ENDS with them; it only
   counts down at the wheel (a rider a feature keeps all run waits in the car); every roadevents bonus bar = driving only.
3. ONE put-away gesture in hud.js for every `H.objective` chip below `OBJ.timed`: tap → folds into the 📱; 📱 › 💬 ›
   🫳 On my screen (controller / keyboard) → Put away / Show. Saved chips (`away: { stamp }`): Ima's list by date.
4. Ima's list: 🙅 Not today (📱 view + a ✋ beside Ima at the door), no nagging, no penalty; "I'll do it after all".
5. Docs (ARCHITECTURE › Put it away, AGENTS rule 13 line, RULES, FEATURES day + roadevents), away-log, one What's New.

## Audit 1 — timed HUD chips / bars (never twice · hidden where meaningless · end with their cause)
| chip | before | now |
|---|---|---|
| 👥 2× COINS (roadevents) | drawn twice once on the objective line; stale copy stayed forever (on foot, inside, after the time) | one chip by reference; driving only; ends when the riders get out |
| 🔥 NITRO / 🍺 COURAGE ×2 / 🚜 CRUSH (roadevents, same `badge()`) | same doubling bug (same code path) | same fix; driving only |
| 🍺 COURAGE ×2 (interiors/bar.js `int-meter`) | one element held by reference; shown only `driving()`; ends at 0 | OK as is |
| 🚗🚗 CONVOY · coins ×2 (party/index.js) | the party chip's text while a friend is near (party runs only) — a different bonus, one chip | OK as is |
| 🔥 Day N streak (meta/progress.js) | 6.5 s, waits for the drive, one element | OK |
| 💥 Damage (streets/props.js) | 4.5 s, one element by reference | OK |
| 📱 DISTRACTED 2× (garage/items.js) | rebuilt from state each frame in one box | OK |
| ⏱ timed jobs: 🅿️ park, 🕐 shift, 💼 hustle job | timed, by reference, end with the job | OK; can't be put away (a timer she started) |
| 🚨 chase (law), 🏃 foot chase | by reference, end with the chase | OK; can't be put away (urgent) |

## Audit 2 — persistent things on the HUD (ends on its own, or the one gesture)
| thing | what it does now |
|---|---|
| 📝 Ima's list (day) | put away (saved all day; tomorrow peeks 8 s then stays away) + 🙅 Not today; light column hides with it |
| 📝 Ima's list with friends (day/together) | put away while it's on |
| 📖 story task (journey/trip) | put away while it's on |
| 🚗 ride, test drive, earn errands, crime news | put away while each is on (errand) |
| 🛡️ Shomrim, 🌍 party game, 🔗 partners, 🏦 heist, 👯 a friend's ask | put away while each is on (mission) |
| 📬 cam mail, 📍 ping / friend ping, 🚗 impound, ⛽ fuel, 👣 foot goal | put away while each is on (info) |
| 👥 2× / nitro / courage / crush | put away while on; end by themselves |
| ⏱ 🅿️ park, 🕐 shift, 💼 hustle, 🚨 chase | NOT away-able (urgent / a timer she started); end on their own |
| road sign (`#tripLabel`), hearts / coins pills, 📱, speedo | the frame of the game, not a task — stays |
| 🛒 inventory chips (garage `gx-hud`: missiles, spray, shields) | what she holds, not a task — stays |
| 🏠 a room's title chip (interiors `int-chip`) | while she's in the room — leaves with her |
| tutorial / controls hint (`padHint`, coach) | first time only, timed |
| banners | timed (`H.banner(…, ms)`) |

## Left
- Nothing for the brief. The phone's "On my screen" row could later list non-objective chips too (none needs it today).
