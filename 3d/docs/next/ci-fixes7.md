# ci/fixes7 — three owner reports (2026-12-06)

Plan (≤ 15 lines):
1. A · Ocean Parkway service-road camera pump. Cause: foot/jump.js camClip pulls the chase lens in to the edge of any tree
   CROWN the lens would sit in (the mall's trees stand 2.9 m from the service lane, crown 3.4 m), and since camfix2
   (9306b4fb5) every pull-in in a town also LIFTS the lens — one 3.5 m in + 1.8 m up step per tree, then an ease out.
   Fix: camClip reports `leaves` (the limit if crowns don't count); the chase cam uses it (the see-through already cuts
   leaves); traffic must stay on the line 0.3 s first unless the lens is inside it; after a pull-in the lens waits 0.7 s
   of clear line before easing out (≤ 6 m/s) while moving; the wall climb eases. Test camsteady.
2. B · Ima's garage pull-out. Cause: the door shot → the kerb shot → the chase cam were joined by STRAIGHT glides
   (core/camera.js applyBlend lerp): the chord dipped in at the car and back out, the kerb shot's look lagged the car off
   a phone's side, and a car she swapped out of was put in the kerb space she sat in (the two cars shoved for ~6 frames).
   Fix: a glide with a focus swings ROUND her (short way / long way / chord, ≤ ~0.6 m a frame, ≤ 3 s); the kerb shot
   looks at the car's middle; features/cars keeps the swapped-out car out of her space. Test camgarage.
3. C · Ocean Parkway traffic all day: per-street flow by hour as data (`features/town/flow.js`), corridors in
   openworld/towntraffic.js, solo + party/online in sync. Test pkwytraffic. Branch ci/fixes7c until landed.

Left: moving traffic on the service roads (they keep their parked cars); Lakewood has no 2-lane street (no corridor);
Kings Hwy has no corridor (a corridor car brushed a parked car mid-street there — not traced);
no highway overpass inside a town for camsteady (the B/Q bridge on Avenue L stands in).
