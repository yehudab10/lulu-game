# ci/coach — 🚌 Mazel Trails (owner 2026-12-06: a parody Monsey-Trails bus, Brooklyn ↔ Lakewood, that she really rides)

## Plan
- `features/coach/` → `ctx.coach`; every number + line in `data.js`. Name: **Mazel Trails** (cream + teal + a gold stripe).
- Stops: Midwood on Avenue P by Ocean Pkwy (the street the interchange's cross road runs straight into), Lakewood on
  Route 9 at the edge of town (same reason). Town data `coach: { street, along }` (one line each town file).
- The coach is a SCHEDULED vehicle like the Q: its pose = a pure function of the world clock (`railNow`) along one
  world-space path built from fixed exit metres (exit.js geometry: the cross road → on-ramp → right lane → the other
  town's exit ramp → STOP → cross road → its street) — the same on every screen, so friends on one departure share it.
- Riding = foot's `script` (as the Q): she's hidden in a window seat, her foot position rides the coach, so the world
  streams, the towns hand over at their lines and law / cars stay as they are. Seated camera + look-around.
- Board while it stands (60 s), fare 12 (`buyExtra`, never below 0), a ten-ride punch card (10th free); ✋ / back before
  it leaves = off; after 15 s ✋ = 😴 nap → a soft cut to the last stretch (her own clock offset).
- No service Shabbos / Yom Tov (the board says so; the last Friday coach is a joke); nothing in Dina's mode.
- On board one thing a ride: a nap (`rested`, once a real day) or the snack lady or a gossip lead. Map pins + goodfor line.
- 2–3 `ctx.connect` rows. Test `coach.js`.
