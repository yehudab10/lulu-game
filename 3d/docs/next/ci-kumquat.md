# 🍊 Kumquat Park — the plan (`ci/kumquat`, roadmap 72 B)

The owner (2026-12-20): "…you could even have the Apple parody company be somewhere. Maybe they could have like a huge
place with things…". Kumquat, the parody phone maker that already sells phones on Midwood's Kings Hwy
(`features/phonestore`), gets its campus: KUMQUAT PARK, a corporate park at its own highway exit. Its own name and its
own look — a kumquat, a leaf, the Maven Bar — never a real company's mark, building or product. New
`features/campus/` → `ctx.campus`, switch `data.js › SWITCH` + `?campus=0`.

## Where: lap metre 1,750, right side (address `hw:campus`)

Lap metres 1,330 … 2,200 on the right are free. I checked this in the game itself, not only in the table: a probe dumped
every `world.reserve`, the pins and the lap places. Gas 'n' Go's bay ends at 1,314 and its sign for drivers coming the
other way stands at 1,490. The Lookout's sign is at 2,210, and its lake reservation starts at 2,320. Nothing else is on
the right: no storefront block (1,557–1,615 is on the LEFT), no lap board, no ramp or accel lane (Midwood's interchange is
3,340–4,050), no U-turn (they sit 400 m before the towns, the rest areas and JFK), and it is not the coast (11.3–20.8 km).
The park takes s 1,630 … 1,870 (x ±120 m model-local), d 8.8 … ~190 m. Its own exit lane runs 1,600 → 1,640, its board
at 1,560 (and 1,940 for the other way). Midwood's exit is 1.85 km down the road one way and 14.15 km the other. The
signs give real distances (`lapmap.miles`).
→ a row in AGENTS.md › Town lots, "the highway lap".

## The site plan (model-local metres, +z toward the road)

- **The exit and the visitor lot** (z 8 … 40, paved 2: she drives and parks; 40 painted bays) with a security booth at
  the lot's gate. **Rafi the guard** waves visitors toward the visitor centre. Badge-holders' cars go through.
- **The lawn**: a great oval lawn (the "Peel"), with a kumquat sculpture on a plinth and paths. Benches, trees on LOW
  draw fewer.
- **The main building**: THE RIND. A low ring, three storeys, broken into four curved wings around the lawn. Glass bands
  with orange fins. It is not a single closed ring (that would be a real campus), it is OUR shape, four petals around a
  core. The KEYNOTE HALL is a dome at the near end; the VISITOR CENTRE + flagship store is a glass box at the lot. The lab
  wing is behind a fence, a badge gate and a hedge.
- **3 serviced plots** for `ci/corporate`'s bigger companies (a pad, a blank sign frame, a door hook
  `ctx.campus.plots()` → `{ id, x, z, w, d, door, claim(company) }`), on the far side of the lawn.
- **Life by the hour** (the world clock, way (a), 0 messages): commuters walking in at 8–10, scooters, a food truck at
  lunch, people leaving at 5–7; night: lit windows, the guard's lamp.

## Inside: rooms on the interiors engine, walked into (no cut)

1. **Visitor centre + flagship store**: the phones table and the cases wall are THE phonestore's catalogue, through its
   cards (`ctx.phonestore.cards` — two lines added in phonestore's style). It is the same table and the same prices, not
   a copy. There is a model of the park under glass and a Maven at the bar.
2. **The Atrium**: four storeys of open light, a kumquat tree, staff crossing the bridges, the lift to the top floor
   (the CEO's office, a rung for later).
3. **The cafeteria ("the Pith")**: a counter where she buys a lunch with an effect through the food hooks that exist (buzz
   / Fed), priced, never free coins.
4. **The keynote hall**: on the shared world clock, three keynotes a real day (11:00, 15:00, 19:00 world time, 12 min).
   A stage, a big screen, slides from a seeded deck, the crowd's ooh, "one more thing". Friends in the seats see the same
   slide at the same second (seeded by the day + the slot, 0 messages).
5. **The lab wing**: behind badge doors. Next year's phone is under a cloth.

## Things to do (landing 3)

Jobs at Kumquat are on `ci/corporate`'s ladder (`ctx.corp`): Maven at the flagship, campus guide, keynote crew,
engineer, and up to the CEO's office. Until that API lands, the place stands without jobs. Golden rule 14: the badge door
can be tried without a badge, a badge can be borrowed, she can walk into the lab, pocket the prototype or crash the
keynote. Security, the Bureau of Beeps (phonestore › BUREAU) and the Shmooze answer. The leaked prototype pays on rule
5 › Corruption may pay: a buyer who pays less each time, with a risk that grows, and a long-run test that shows it is
not an income. Hooks for `ci/secrets` (a trail can end in the lab) and roadmap 68 (`ctx.corp` books). A "Featured
apps" wall reads `features/apps`' list read-only.

## Budgets (measured and reported in each landing)

Code-built and merged: ONE model for the park (the shell, the glass, the signs atlas, the glow, the lawn) — target ≤ 12
draws and ≤ 45 k triangles at the lot, and LOW draws less. The crowd is instanced (≤ 3 draws). Built a step a frame with
the road chunk (the farm's pattern), the rooms are warmed from ~24 m, and nothing is built in one long frame. The numbers
are checked against `nolag` / `lookpass` bars and go into each report.

## What friends see

The place, its signs, the commuters and the keynote are the world's: seeded and clocked, the same on every screen.
Her purchases and her lunch are her own. A leak or a crashed keynote is ONE `ctx.mp.event` (a few an hour at most).

## Rules

Shut on Shabbos / Yom Tov: the gate is down, there is no keynote and the rooms are dark (`ctx.seasons.day()`). There is
nothing in Dina's mode. Nothing holy, no real people, no politics, no new pop-ups (test `calm`). Client only. The lap's
geometry is shared, so the highway tests run after the exit is placed: `exits`, `onemap`, `sweeproad*`, `sharedhwy`,
`looproad`.

## Tests

`campus` (the place: address, paved, reserve, the pin, the signs, the budget, Shabbos, Dina, the switch) ·
`campusrooms` (each room in and out, the store through phonestore's card, the keynote's seeded slide on two clocks) ·
`campusjobs` later · plus `core,platform` and `node scripts/runlocal.js --close`. Pictures go to
`3d/docs/qa/campus-*.png` (a phone upright, a phone sideways and a desktop, by day and by night).

## Landings

1. The exit + the park outside + the pin (this branch first).
2. The rooms + the keynote.
3. Jobs (`ctx.corp`), the badge, the lab, the leak.
