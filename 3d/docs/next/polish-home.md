# 🏠 ci/polish-home — Midwood + Lakewood on foot, and life at home (roadmap 92, started 2026-12-23)

Played first (2026-12-23, a new save + `&enable=all`, phone sideways + upright, offline and on a local relay). What held this part back, best
first, and where it stands:

| # | what a player noticed | measured / seen | done |
|---|---|---|---|
| 1 | **The shopping streets were empty.** The shared walkers go round whole blocks; Kings Highway and Avenue J's north side have none, so no walker ever went there; the same people at 5 am and 5 pm | online, 5:30 pm, people within 25 m at seven shops: 2 · 5 · 3 · 2 · 0 · 2 · 0 → **13 · 9 · 9 · 7 · 7 · 10 · 12** (then a little denser) | ✅ `homes/avenue.js`: people with errands by the hour, the weekday, the shops' hours: bags, windows, phones, bakery lines, talkers, school kids |
| 2 | **Nobody knew who she is**: a passer-by knew one thing (a burglary), 💬 was one small pool | | ✅ `memory/talk.js`: 25 things she can be known for, said on the street, at doors, by Ima, Abba, Dina and herself |
| 3 | **Home had no time of day**: "dinner's at seven" and never a dinner; Ima at the stove + Dina at the TV at 3 am, and on Shabbos | | ✅ `decor/hours.js` |
| 4 | **Dead ends + sameness**: 37 fronts said COMING SOON; every one-joke shop had the same gift boxes inside, a barber too | COMING SOON 37 → 15 | ✅ 22 shops; every one-joke shop has its own thing (`room-wares.js`) |
| 5 | **Every room's camera** swept ~9,000 triangles with up to 73 rays every few frames | `fadeOccluders` × 60 in a house: 182 / 150 ms → **11 / 15 ms**, the same 189 hits of 189 | ✅ `core/raytree.js` |
| 6 | **The first minute**: on her own porch 4 of 6 directions looked down at the siding; the hedge filled the bottom of an upright phone; "Pop into a shop" ticked by her own door; "say hi to 2 people" never counted anybody in a town; "A car. Any car. Please." next to her car | pictures | ✅ |
| 7 | What walking into a house costs: one frame of ~320 ms on this machine (the room built in one go: `loadNow` › `build`), then the ground's shadows (`ground.js` › `prepare`, 125) | CPU profile | next |
| 8 | Lakewood on foot: played only by the numbers so far | | next |

(A correction to the first version of this file: my first online counts were taken at 3 am of the shared sky, which is why they were all zeros. The
numbers above are with the relay's clock set to 5:20 pm, before and after on the same spots.)

Pictures: `3d/docs/qa/polish-home/`.

## What it costs
5:30 pm, 844×390, the same frame without → with the avenue's people (`triangles`; draws within ± 20):

| | Kings Highway | Avenue J's corner |
|---|---|---|
| MEDIUM | ~100k → ~180k | ~180k → ~240k |
| LOW | ~95k → ~143k | ~172k → ~226k |

That is past the towns' 120k budget at rush hour (Avenue J was past it before, without them). What keeps it there: `AV.near` (at most 10 / 18 drawn
whole) and the thinned figure from 8.5 m, not 15 (`C.farAt`; HIGH keeps 15; side by side at 2× a phone's size nobody can tell at 5 m). At 10 pm the
budget holds (`nightlife`): `HOURS` has under a third of them out by then.
The crowd's own time ~0.15 → ~0.5 ms a frame here. Nothing is worked out for a row more than 120 m away. **Not measured: a real phone.** If a weak one
feels it, `AV.every` (metres of shopfront a person) is the one number to raise.
A one-joke shop: 35–38 meshes, 26–33k triangles.

## Decided
- The new street people are the SAME crowd (same figures, ✋, scatter, fights): two more draws (the bag, the phone). Where each is comes from the
  clock alone (golden rule 11 a), built only from what every screen has: not from who claimed a front (a test caught that), and from numbers
  rounded to the millimetre (a lap further on, −0 turned a south-facing row into another one: `townlaps`).
- Dinner gives one heart a real day (food, like cholent) and no coins.
- Shabbos + Yom Tov at Ima's: nobody at the stove, no TV. No table laid: nothing holy is a scene to play.
- Late at night Dina isn't on the porch; her mode's door in Lulu's room is always there.
- `ci/newlook` owns bodies, fronts and street furniture: only WHERE people are and WHAT they do changed.

- Somebody whose shop is shut, or whose front nobody has taken, takes another way (`ways`): asking for every door on her errand to be open kept
  half of Kings Highway at home, and the first test let it through because it only counted who was left.

- `features/connect/talk.js` (ci/polish-connect) landed the same idea the same day under the same name, `ctx.talk`. Both stay: theirs speaks to her
  face and goes first, mine became `ctx.blocktalk` (overheard, children, doors, the dinner table, herself). `ctx.talk.waiting(kind)` is new.

## Next
For whoever takes over (landing 1 is on main; a new session, same branch name restarted from main):
1. **The one long frame walking into a house** (row 7): ~320 ms on this machine. `loadNow` › `build` in `interiors/engine.js`, and `ground.js` › `prepare`.
   Build the room in slices behind the door's dissolve; `roomperf` has the numbers per room.
2. **Lakewood on foot at every hour**: measured and tested like Midwood, but looked at by eye much less.
3. The NEW MOVE card sits over the ROLL! float (upright + sideways).
4. The 23 "Accountant · Lawyer" and 12 "Dentist upstairs" doors: a bell with somebody answering, at least.
5. The distant crowd figure is 161 triangles, ~100 of them on the avenue at rush hour (16k): a lighter one past 40 m would pay for itself.
6. LOW draws whole bodies near her (3.7k–5k triangles each): it has no thinned figure in between.

Red on main too, not from here (compared on plain main, 2026-12-23): `towhome` (Tuvia's car stops 114.5 m from her: the door scene never plays),
`artblockpeople` (the new people are off since 96a539f9), `alive` (subwayOld's props; page errors "reading 'stop'" / "reading 'tr'"; on this branch once also
"pets/rig: unknown animal chicken", not looked into).

## Sync log
- 2026-12-23 — landing 1. Joined with polish-connect's `ctx.talk`; found by the tests on the way: a new way was looked at from the old one (people stepped
  out of nothing), ten at night was over the triangle budget, a person without a row threw in the crowd's tick.
- 2026-12-23 — survey, plan; rows 1–6 built and tested.
