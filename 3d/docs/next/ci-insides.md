# ci/insides — houses that are really different inside (roadmap 71 a–d)

The owner, 2026-12-20: *"while houses can have different layouts, they're all similar with props and people. Props can
be improved as well with how usable they are and different variety in the houses. Also too many things can be too close
together in a house. Safes also seem to be mostly the same."* `ci/secrets` builds (e)–(f) on the placement service below.

## What I found (walked 24 houses, both towns, all seven types — `scripts/tests3d/insidesurvey.js`, `INSIDESURVEY=1`)

- **The same room in every house.** Every living room is couch-in-the-middle / armchair right / bookcase right corner /
  TV on the left wall / floor lamp / rug / coffee table, in the same spots to the centimetre, whatever the type. Every
  kitchen is the same counter–stove–fridge run with the round table in the middle. The type changes the colours, the
  room list and one clutter Kit; the furniture underneath never moves.
- **The people are the same people.** The cast is from 8 rigs; who they are (a trade, an age, money, a hobby) isn't
  known anywhere — `life.js` has two traits and a schedule, nothing a house could be dressed by.
- **Cramped, measured:** 5–9 pairs of solid pieces closer than 0.45 m in every house (couch ↔ armchair 0.22 m, armchair ↔
  bookcase 0.02 m, coat rack ↔ plant 0.00–0.25, the big family's stroller touching the TV, the extension touching the
  table). The tables stood in the middle of the doorway line, so the way from room to room went round them.
- **✋ stacked:** 17–21 pairs of ✋ spots under 0.75 m apart in every house (the pan's grab 0.32 m from the cholent, the
  rolling pin's 0.11 m from the kitchen window, three chairs' sits in a row 0.70 apart, the leaf blower + a broom + a hat
  all at the coat rack). 3–5 ✋ spots inside a piece (the kugel's grab inside the Shabbos table).
- **Safes:** one look (the grey box with a gold knob), one way in (the keypad card), five hiding places, the same
  envelope + two keepsakes in every one.

## What I'm building, in this order (each a landing a player notices)

1. **(c) Room to walk** — `features/homes/layout.js`: ONE placement pass for everything on a house's floor. THE LANE (a
   band through every doorway + the strip from the front door) stays clear; two big pieces are one group (the kitchen
   run, the table + its extension) or ≥ 0.7 m apart (a gap she fits through); small ones ≥ 0.12 m; nothing tall in front
   of a window; every ✋ ≥ 0.7 m from every other and on free floor. The furniture is DATA (`FURNISH`: each piece's
   wanted spots, best first) and the tables stand back from the lane so a seated guest never blocks it. People who
   stand still stand out of the lane. Test `insides` (every type × 4 doors × both towns: the gaps, the lane, ✋ spacing,
   reach for a 0.9 m-wide body, nobody in a wall, the same door twice = the same house, + draw-call numbers).
   **+ the placement service for `ci/secrets`** (`ctx.homes.addInside(id, fn)`, `ctx.homes.who(id)`), landed with it.
2. **(a) What's in a house follows who lives there** — `who.js` (pure per door id): stage (newlyweds / young family /
   family / big family / Bubbe alone / three generations), trade (leaning on the traits: a plumber's toolbox in the hall,
   a baker's trays), money (tight / comfortable / well-off), a hobby (snow globes, clocks, a model railway, a fish tank,
   a budgie…), the house's state (settled / just moved in / mid-renovation / spotless / lived-in), a teenager's room.
   Dressing is DATA by those (pieces through the same layout + things into the type's ONE merged Kit — no extra draw
   calls); the furniture's wanted spots vary per house (mirror, which wall the TV is on); residents dressed for their
   trade and busy with it (a pose + a held prop), their lines tinted by it. Nothing holy is a prop.
3. **(b) Props that do something** — on `features/usables` (no second system): a thing can carry `uses` (2–4, data),
   ✋ does the first, the label shows it; a quick second ✋ on the same thing cycles to the next — each with its own
   gesture, sound and small effect (the fridge: open · a snack (no hearts) · read the magnets; the TV: on/LOUD/off ·
   change the channel; the trade's own things: the plumber's toolbox, the baker's mixer, the hobby's shelf).
4. **(d) Safes that differ** — kinds (behind a picture, under the rug, a cookie tin, a locked filing cabinet, a fake book
   on the shelf, the classic dial), each opened its own small played way (the keypad, turning a dial, finding the
   cabinet's key, picking the hollow book, prying the tin's lid quietly), contents that fit the household (a baker's
   recipe card, a plumber's spare keys…). `opened()` + the caps (120–320, ≤ 4 / ≤ 1,000 a real day, again after 3 days)
   + SAFE-CRACKING in court are untouched; the five safes tests stay green.

Measured before / after (test `insides` PERF lines, the living room, the fast clock's frame): see the Sync log.

## Working with ci/secrets
Agreed shape (message 2026-12-20): `ctx.homes.addInside(id, fn)`; `fn(H)` runs in every house build after the
furniture + the type's dressing, before the residents; `H.spot({ w, d, room, against, clear, tag })` reserves a free
footprint (+ `clear` m of floor in front) through `layout.js`; `H.add(obj, at)`; `H.look({ id, at, label, action })`
(ids `sx_…`, spread with the rest); `H.rng(tag)`; `H.home.who`. ≤ 1 draw call + ≤ 2 looks a house from them.

## Sync log
- 2026-12-20 — survey; plan; the placement service shape sent to ci/secrets.
- 2026-12-20 — LANDING 1 (9e780c6): room to walk + the placement service. Living-room draws vs main, same door (PERF, 14
  type × town): equal or lower (midwood bigfamily 223 → 201 calls, 51.7k → 46.9k tris).
- 2026-12-20 — LANDING 2: who lives there, things with several uses, safes that differ. Whole-house totals vs main, same door
  (lakewood:57:216 starter, mid-renovation electrician with a train set): 149 → 154 meshes, 50.1k → 52.4k triangles (the
  dressing is in the type's ONE merged Kit; its solid pieces add ≤ 2 meshes). Living-room PERF: +0–5 calls, +1–3k tris.
- 2026-12-20 — THE COORDINATOR'S ASKS: (1) the `nightlife` budget measure made repeatable — the game is HELD while the crowd
  is rebuilt from pinned dice (`crowd.js` › `crowdSeed`) for the graphics level, the trains' offline timetable (the device's
  real clock — `rail.js` › `railNow`) is put on a fixed second, and the count is one exact run of steps; (2) the crowd's far
  figure (`skinrig.js` › `thinSkin`, past ~15 m: the man 4,728 → 2,148 triangles, same picture — `docs/qa/insides/farfig-*`);
  (3) 🍳 the loud way to open a safe (`safes.js` › `bash`, test `safes5`). Numbers in the report to the coordinator.

## Left (ideas, not promises)
- (done 2026-12-20) The kitchen table: the little two-seat one now stands mid-kitchen between the counters and the lane,
  in view; the big one only in front of the lane where the middle has no room. A ✋ with nowhere of its own left (a crowded
  kitchen's second window, an extra grab) is left out rather than stacked (house.js › spread).
- More solid pieces per trade (a tailor's sewing table, a mechanic's engine on newspaper) and per hobby; a second wall
  thing for the bare new-build only when its owners are collectors.
- Ima's house (decor) keeps its one-use things; it could take `uses` too (decor's call).
- Safes: the cabinet's key / the book's title could also come from the door chat (safes-talk) for a third route.
