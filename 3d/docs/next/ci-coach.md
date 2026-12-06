# ci/coach — 🚌 Mazel Trails (owner 2026-12-06: a parody Monsey-Trails bus, Brooklyn ↔ Lakewood, that she really rides)

LANDED 2026-12-06. ARCHITECTURE › The Mazel Trails coach + the `ctx.coach` contracts row.

## What's there
- `features/coach/` (data · path · model · index) → `ctx.coach`; every number + line in `data.js`.
- Stops are town data `coach: { street, along, name }`: Midwood on Avenue P by Ocean Pkwy, Lakewood on Route 9 (the
  streets the interchanges' cross roads run straight into). A rides shelter, a canvas departures board (2 Hz), an
  ARRIVALS pole, a useit bench.
- The coach is scheduled like the Q: its pose is a pure function of `railNow` along one world path (street → cross road →
  on-ramp → highway → off-ramp → STOP → cross road → street), so it's the same on every screen with no new messages.
- Riding = a foot script (`noPickups`, `footY`): F.pos follows her seat, so streaming + town hand-over just work. The coach
  waits at the T until the town ahead stands. The camera is her window seat.
- The fare (12) goes through `buyExtra` when it pulls out. The 10th ride is free. ✋ before it leaves gets her off.
- On board: the knish (6, fed), 😴 the nap after 15 s (a cut to 650 m before the exit, `rested` once a real day), chatter.
- Connect rows: `coachRegular` (Shimon waives ride ≥ 6), `tuviaCoach` (a text + a ping while her car's impounded),
  `imaLateCoach` (fed, after a coach into Midwood after 9 pm).
- Tests `coach` (the whole loop + budget + phone sizes) and `coachfriends` (two pages: the same coach, the shared seat).

## Left for later
- A real gossip lead: `gossip()` asks `ctx.homes.safes.lead()`, which homes doesn't expose yet, so the ride line is used.
- Coaches seen from the highway when she isn't riding (only her own coach + the ones at her town's stop are drawn).
- More stops (Monsey, Boro Park) once those towns exist.
