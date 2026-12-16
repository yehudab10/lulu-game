# ci/redsweep7 — hand-off (landed on main at babfe672)

## Fixed on this branch
- **usables2**: Ima's TV ✋ had fallen inside the couch (decor/house.js gives the TV its own `use` spot). The phone check
  was updated because the phone is now usable on purpose.
- **petsmp**: a trick sent while switching rooms arrived late and was dropped (pets/net.js keeps events < 3 s old).
  "That name can't be used" could be dropped as chatter, so it now always shows (`prio: 2`).
- **qacar**: the test was outdated; since fixes7 the chase cam cuts tree leaves at the lens.
- **flow**: the test was outdated; the glide from the door shot has been 1.2 s since e57849db.
- **sweeproad3** (rear-end part): a responding Hatzalah (33+ m/s) couldn't stop in 26 m and rear-ended her
  (traffic.js caps lane AI at a speed it can still stop from).

## Still red on main (not touched here)
- **earnvalet**: "…✋ TAKE THE KEYS" — never offered. Red on clean main.
- **arrestfix**: "reload bail: the cell menu" never reached (lawJail → title → footRun). Red on clean main, locally.
- **partners**: the guest/host jail checks fail, then "partners threw". Red on main.
- **qafriends**: "…and she's in control" fails. Red on clean main.
- **carsvisible**: midwood · low (driving at noon, on foot at night): "every moving car near the camera is drawn" fails.
- **purpose3pics**: "the reference is handed over, the page is up in her hands" fails.
- **friendsride**: "B: riding with A (always)… B is in A's passenger seat" fails.
- **sharedhwy**: flaky on main, a different check failing each run (train-crossing queue, holding back behind her, car
  alarm on B, billboards). 1 of 3 green on main 17d0341c.
- **sweeproad3**: "drive: the lap: no flat glitch" — now and then the picture goes one flat dark colour at night.
  No cause found.
- **earnrate**: listed by the coordinator; I didn't look at it.
- **qa14**: red on main and on ci/polish4 too; not looked into.
- **idlelife**: listed by the coordinator; I didn't look at it.
- **airport** (kerb hold): listed by the coordinator; not looked into (features/airport is off-limits for this sweep).

The car ✋ reds (useitplay, hudfit, jfkcars, partyplus) belong to the agent who made the hotwire change.
