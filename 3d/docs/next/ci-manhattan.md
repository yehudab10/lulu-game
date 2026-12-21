# 🌆 Manhattan — the way there, the ground, the way back (`ci/tunnel`, roadmap 74 A)

The owner (2026-12-21): "a parody of Wall Street somewhere off the highway where u can put a parody of the battery tunnel
to get there with a toll fee and build Wall Street with Times Square in the future. Even better if u can have manhattan
have another road into the highway closer to Lakewood — almost like not a shortcut — same idea as irl."

New `features/manhattan/` → `ctx.manhattan`. Switch: `data.js › SWITCH` (OFF until the drive in, the ground and the drive
out are green); `?manhattan=1` turns it on for a page (the contract below works while it is OFF, for B / C / D).

Four sessions build row 74: **A `ci/tunnel`** (this: the way there + the ground + the lots) · **B `ci/wallst`** (what
stands on the lots, the people) · **C `ci/stocks`** (the market) · **D `ci/finance`** (careers + the crooked side).

## 1. The names (parody only — no real company, exchange, index, logo, sign or person)

| thing | name | the joke |
|---|---|---|
| the borough | **Manhattan** | a real place name, like Midwood / Lakewood / JFK |
| the way in, near Midwood | **the Dead Battery Tunnel** | the Battery Tunnel; "it's been dead since 1950" |
| the way out, toward Lakewood | **the Hollandaise Tunnel** | the Holland Tunnel; it's yellow inside |
| the money street | **Gelt Street** | Wall Street |
| the cross street of the exchange | **Broke Street** | Broad Street |
| the park at the tip | **Dead Battery Park** | Battery Park |
| the little plaza with the statue | **Kugel Green** | Bowling Green (the statue itself is B's) |
| the pass on the windshield | **Easy-Peasy Pass** | the toll tag |
| the toll collector | **Marv** (in the booth at the Dead Battery plaza), **Dolores** (at the Hollandaise plaza) | |
| other streets | Broadway, West St, Water St, Pine St, Canal St | real street names, as Midwood has |
| the future block | **"Future Home of Times Square-ish"** (a fenced, empty block at the top of Broadway) | not built now |

B names the exchange, the brokerage, the fund, the regulator, the bank and the statue (parody names, B's data).

## 2. Where (checked in the game: a probe dumped every `world.reserve`, the places, the pins, the signs and the road's heading every 100 m)

**Mouth A — the Dead Battery Tunnel: lap metre 4,850, right side, address `hw:manhattan`.**
Free on the right from 4,716 (Kugel Acres' reservation ends) to 4,980 (the rest area's ½-mile board), the shop block at
5,030 … 5,100 is at d ≤ 34 only. Midwood's on-ramp ends at 4,050, its lap board stands at 4,120 — so this is the first
thing past Midwood toward Lakewood: "leave Brooklyn, take the tunnel" (the real geography). The road's heading moves
0.14 → −0.06 rad over 4,700 … 4,900 (a gentle bend, radius ≈ 1 km); nothing here needs a long straight: the slip road
leaves at 4,760 and swings AWAY from the road, the toll plaza stands across it at d ≈ 70 … 110, the portal at d ≈ 170
facing back toward the road, dug into an embankment (the hill hides the tube). Reserved: s 4,722 … 4,975, side 1,
d 7.5 … 260 (+ the plaza's own colliders). Boards: ½ MI at 4,200 (d 10.6, free: between the lap board and the rest
area's 1-mile board), NEXT RIGHT at 4,560 (before the farm's reservation), and one for the other way on the left at 5,040.

**Mouth B — the Hollandaise Tunnel: lap metre 11,100 (moved from 11,050: the tube stub runs back alongside the road and must clear Hatzalah at 10,734), right side (address `hw:manhattan:b`).** Free on the right from
10,905 (the shop block ends) to 11,210 (Lakewood's ½-mile board); the coast starts at 11,263; JFK's thin planning strip
(7,310 … 11,200, d 9 … 22) only keeps the towns' / rest areas' planners away and is not a place. Heading 0.05 → 0.15 rad
over 10,900 … 11,200. ≈ 700 m before Lakewood's interchange (11,740) — "another road into the highway closer to
Lakewood". The portal at d ≈ 180, the road comes down to an ON-ramp with an accel lane 11,020 → 11,190 (merging right
lane), and a slip road off it for drivers coming the other way. Reserved: s 10,912 … 11,205, side 1, d 7.5 … 260.

Both mouths are on every lap at the same metres (lap metre + n × 16,000), like Kumquat Park.

**THE ROUTE IS UNTOUCHED:** Manhattan is NOT a `ROUTE` stop (towns/index.js), no interchange is added, Midwood and
Lakewood keep their exits and their order, every friend's lap is the same. The mouths are roadside places (the
`world/places` + campus pattern), not towns' exits.

## 3. Manhattan itself: a stand-alone town on the town engine, at its own far origin (decision + why)

`features/town/towns/manhattan.js`, a `region: "us"` town that is not on the ROUTE (like Tel Aviv / Jerusalem), origin
**{ x: 5200, z: −9800 }** (south of the highway, which only heads north from (0, 0); clear of Lakewood (−152, −3200),
Midwood (260, −5650), Jerusalem (−9000, −15000), Tel Aviv (−13500, −16500)), `s0: 640000`.

**Why the town engine and not a campus-style model by the road:** the engine already gives a place she DRIVES and
WALKS: streets with kerbs, sidewalks, crossings, stop lines, lamps, street-name blades, parked cars, its own traffic +
buses + a cop (`copRoute`), the crowd rig (homes/crowd — B's people), foot bounds, ✋ doors, the Map, friends'
positions per town (`openworld.zone`), law + court on its streets — and an EMPTY block face (`faceKind lot`, the Tel Aviv
hotel precedent: ilhotel builds on it on `town:enter`) is exactly a lot B can build on. A campus-style model would
redo all of that by hand. **Why stand-alone and not attached at an interchange:** attaching means a ROUTE stop (the
fixed order changes) and a footprint beside the lap (there is no free 600 m square near Midwood). **Why the tunnel
makes that seamless:** both tubes look the same inside on both sides (the same tiles, lamps and traffic), so the swap
from the lap to the town happens INSIDE the tube, ~40 m past the portal, carrying her speed and lane — no fade, no cut.
The far side is built ahead in slices while she drives up to the toll plaza (≈ 300 m and a stop), so the swap frame does
no building. When she leaves, the stand-alone town is disposed (it costs nothing while she's elsewhere).

**The engine gets ONE small, additive change (mine, in `features/town/`):** a stand-alone town can be built ahead in
slices (`ctx.town.prebuild`-style, the attached towns' generator reused) and entered with `at` + her speed (`enter({ town,
at, speed })` already exists). Nothing changes for Midwood / Lakewood / Israel.

## 4. THE GROUND — street grid (town-local metres: +x east, +z north; world = origin + local, no rotation)

```
          z
  430 ┤        ║Broadway (barricade: "MIDTOWN — UNDER CONSTRUCTION")
      │  ┌─────╫──────┐
      │  │ FUTURE HOME│  ← reserved block (fenced, empty): Times Square later
  220 ┤  └─────╫──────┘
  200 ┼══Hollandaise Tunnel══╪═══Canal St══════╪════════╪════════╡
      │   ←(portal x −280)   │                 │        │        │
   60 ┤                      ╪════Pine St══════╪════════╪════════╡
      │                      │ bank   │brokerage│ fund  │        │
 −100 ┤                      ╪═════GELT STREET═╪════════╪════════╡
      │                      │        │EXCHANGE*│ regul.│        │
 −260 ┤                      ╪═Dead Battery Pl═╪════════╪════════╡
      │      Dead Battery Park   [Kugel Green]          (harbour) │
 −330 ┤                   portal ↑
      │              Dead Battery Tunnel (to z −800)
      └──────────────────────┼────────┼────────┼────────┼──── x
                           −240     −80       60      200
                          West St  Broadway Broke St Water St
```

- **West St** x −240, z −330 … 230 — 2 lanes each way: the tunnel road comes up into it from the south; the Hollandaise
  Tunnel leaves it at Canal St going west.
- **Broadway** x −80, z −260 … 430 (its north end: the Times Square block + a barricade). **Broke St** x 60 and
  **Water St** x 200, z −260 … 200.
- **Dead Battery Pl** z −260, **Gelt St** z −100, **Pine St** z 60, **Canal St** z 200 — all x −240 … 200.
- **The Dead Battery Tunnel** (a street of the plan, roofed): x −240, z −800 → −330 (the swap point at z −760; she arrives
  heading north). **The Hollandaise Tunnel**: z 200, x −240 → −760 (swap point at x −720, heading west).
- 9 blocks of ≈ 140 × 150 m; sidewalks 4.5 m (Gelt St 6 m), zebra crossings at every corner, traffic lights on Gelt St,
  Broadway and West St (stop signs elsewhere — the engine's), kerb parking on Pine + Water St, a cab rank on Broadway.
- **Buildings that are not lots:** a new faceKind `tower` — tall cheap facades (code-built, 3 heights, window bands, a
  cornice; ONE merged look per cell like the engine's other fills) that read as TALL from the street; LOW draws fewer
  floors. **The skyline backdrop:** the engine's skyline lines with a tall-box option — tall from far (silhouettes against
  the sky, lit windows at night), flat cards up close; the harbour south of Dead Battery Park (a water plane + a ferry
  silhouette).
- **Spawn lanes for B's crowd:** every sidewalk is a crowd lane (`crowd.weights`: Gelt St 5, Broadway 4, Broke St 3,
  the rest 1); the plaza + Dead Battery Park are standing spots.

## 5. THE LOTS — `ctx.manhattan.plots()` (the contract for B, C, D)

Each pad: `{ id, kind, name, x, z, w, d, x0, x1, z0, z1, door: { x, z }, facing, street, owner, claim(owner) → bool,
release(owner), world() → { x, z } | null }` in town-local metres (x, z = the pad's middle; `facing` = the side its door
faces: n / s / e / w; `world()` = origin + local — the same on every screen, no rotation). `claim` is first-come; the
reserved block refuses every claim.

| id | kind | where | x0 … x1 | z0 … z1 | door (facing) |
|---|---|---|---|---|---|
| `exchange` | the big corner lot | Gelt St × Broke St, SW corner | −8 … 48 | −162 … −112 | (48, −137) **e** on Broke St (+ its Gelt St face) |
| `brokerage` | mid | Gelt St, north side, Broadway → Broke | −62 … −16 | −88 … −52 | (−39, −88) **s** |
| `fund` | mid (tower) | Gelt St, north side, Broke → Water | 80 … 126 | −88 … −44 | (103, −88) **s** |
| `regulator` | mid | Gelt St, south side, Broke → Water | 80 … 126 | −156 … −112 | (103, −112) **n** |
| `bank` | mid (tower) | Broadway, west side, Gelt → Pine | −138 … −92 | −86 … −40 | (−92, −63) **e** |
| `plaza` | small plaza (the statue) | Kugel Green, Broadway's foot below Dead Battery Pl | −100 … −60 | −298 … −270 | statue spot (−80, −284) |
| `timessq` | RESERVED (not built) | Broadway's top, north of Canal St | −190 … 30 | 222 … 420 | — (a fence + a sign) |

`ctx.manhattan.kerbs()` — cart spots (a kerb + the sidewalk behind it, facing the sidewalk): `gelt1` (−40, −108) n ·
`gelt2` (30, −92) s · `gelt3` (100, −108) n · `broke1` (52, −60) w · `broke2` (68, −180) e · `bway1` (−72, −20) e ·
`plaza1` (−60, −262) s.

**How B builds on a lot:** on `manhattan:built` (and `town:enter` with `town: "manhattan"`) add its own group to
`ctx.manhattan.root()` in town-local metres (it goes when the town goes), colliders through `ctx.town.addCollider`, ✋
doors / rooms on the interiors engine as campus did — the ilhotel-on-Tel-Aviv pattern. Until B claims a lot the engine
leaves the face empty with a site hoarding ("COMING SOON — probably a bank"). C and D read `plots()` / `kerbs()` and
B's buildings; they never need my code beyond that.

## 6. THE WAY IN — signs, the toll, the crooked roads (golden rules 5 + 14)

- **The toll plaza** (both mouths, inbound only — leaving Manhattan is free, as in real life): three lanes; a booth in
  each with a person (Marv / Dolores, a bubble each, never a pop-up), an arm, a red/green light; an Easy-Peasy lane.
  **8 coins** (the coach is 12 a ride, so it's a fare, a sink; a ⚡ on the Easy-Peasy lane if she owns a pass — its own
  price, D/C can sell it later). A wallet that can't pay: Marv says "No money, no Manhattan" and the arm stays down.
- **The crooked roads (each one can go wrong):**
  1. **Tailgate** the car ahead through the gate (stay within ~1.2 s): the arm comes down on the roof if she's late (a
     dent, a bump) — or the camera reads her plate: a **toll-evasion notice by mail** (a letter in 📱, the toll × 5)
     through the law's existing mail-ticket road.
  2. **A "borrowed" Easy-Peasy Pass** (from Shmerel's van / a friend's car — D can add more sources): works until the owner
     reports it (a chance per use): then the lane flashes red, Marv calls it in, and **a cop waits past the tunnel**.
  3. **Talk your way through** (✋ Marv: three lines — "my aunt's in the hospital", "I'm a reporter", "I'm Marv's
     cousin"): it works sometimes; when it doesn't, **the booth remembers the plate** (`lulu3dSave.manhattan.marks`) — he
     won't fall for it again, and the next talk costs a ticket.
  4. **Run the arm**: it breaks, the plaza camera flashes, **a cop past the tunnel** (law heat as a dodged stop).
- **Shabbos / Yom Tov:** the booths are dark and unmanned, the arms are up with a sign ("CLOSED — Shabbos. Nobody's
  collecting. Nobody's driving either, right?") — the game's own Shabbos rules decide whether she drives at all
  (`features/shabbos`); the town is quiet (B: nobody at work, C: the market shut).
- **On foot:** the tunnel is not walkable — a sign at each portal (NO PEDESTRIANS · NO BICYCLES · NO EXCUSES) and Marv
  says so; the good way is a ride (the coach doesn't go there; a cab from Manhattan's rank goes back out — later).

## 7. THE TUNNEL

Driven, short: ≈ 470 m (Dead Battery) and ≈ 520 m (Hollandaise) inside the town + a 60 m stub at each lap mouth. A
tiled tube (white tiles with a coloured band: blue for Dead Battery, egg-yellow for Hollandaise), a lamp row both
sides, a catwalk, lane lines (double white: NO LANE CHANGES), "NO HONKING (we know)" signs, exit-sign gantries at the
far end; two lanes one way + two the other. Traffic in it (the town's cars on the tunnel street, the stub's on the lap).
Its own sound: a road roar under a roof (a filtered loop + an echo on the horn). One code-built model per tube (≤ 4
draws: tiles + lamps glow + signs + road) — the same model on the lap stub and in the town, so the swap is invisible.

## 8. THE SECOND ROAD OUT — "almost like not a shortcut — same idea as irl"

Highway A → B: 6,200 m (≈ 3 min at her cruising speed, more at the limit). Through Manhattan: the slip road + the toll
stop + 470 m of tunnel behind the tunnel traffic (no lane changes, ~40 mph) + ≈ 900 m of city streets with lights + 520 m
of Hollandaise behind traffic + the on-ramp. **Tuned so the fastest LEGAL run through Manhattan is never faster than the
highway at the speed limit** (a test drives both with the fake controller and checks; the tunnel traffic and the lights
are the dials). It's another way, costs the toll, and Manhattan is the point. Both mouths work both ways: in at B
(toll), out at A (free) — the Mazel Trails coach never takes it.

## 9. The 📱 Map, the coach, What's New

A pin `hw:manhattan` (Dead Battery Tunnel · toll 8) + `hw:manhattan:b` (Hollandaise Tunnel), Manhattan's own street map
in the town section; the Mazel Trails driver's ONE line passing mouth A ("On the right: the Dead Battery Tunnel to
Manhattan. Eight coins to go in, free to come out. We don't go. We have a schedule."); ONE What's New note when the
switch goes on.

## 10. Budgets (met, never raised, never by cutting looks)

The lap mouths: one model each (≤ 6 draws, ≤ 18 k triangles), built with their road chunk, nothing while elsewhere.
Manhattan: within Midwood's measured numbers on every tier (perfroute: draws / triangles at the busiest corner), the
towers merged per cell like the engine's other fills; LOW draws fewer floors and a shorter skyline. Built in slices
(no frame > the engine's `worst` bar). Disposed when she leaves.

## 11. Rules

US only (`ctx.region`: abroad she can't reach the highway anyway; no flag of my own). Dina's mode: nothing (no mouths, no
signs). Nothing holy, no politics, no real people or marks, no new pop-ups (test `calm`). No free coins (the toll is a
sink; nothing here pays out). No server. Not the iOS ids or the app version.

## 12. Tests (`scripts/tests3d/manhattan*.js`)

`manhattan` (the contract: plots / kerbs / claim / addr; the mouths + reserves + signs + pins; the switch; Dina) ·
`manhattandrive` (the fake controller: drives off at A, pays, through the tunnel — the swap carries speed + lane, no
long frame —, drives Gelt St, parks, walks, drives out the Hollandaise and merges at B; and the other way) ·
`manhattantoll` (tailgate / borrowed pass / talk / run the arm — each consequence; Shabbos) · `manhattantime` (not a
shortcut) · `manhattanbudget` (draws / triangles / build slices). Plus `sweeproad*`, `sharedhwy`, `looproad`, `lapseam`,
`roadside`, `exits`, `exitsign`, `coach`, `farm`, `campus`, `worldplace`, the multiplayer ones, `core,platform`,
`node scripts/runlocal.js --close`. Pictures: `3d/docs/qa/manhattan-*.png` (844×390 + 390×844, ×2).

## 13. Landings

1. **This plan + the contract** (`features/manhattan/data.js` + `index.js`: `plots()`, `kerbs()`, `at()`, `inside()`,
   `addr`, `on`, `root()`, events) — OFF, `?manhattan=1`.
2. **The ground**: the town def + the tower facades + the skyline + the stand-alone sliced build (`?manhattan=1&town=manhattan`
   puts you there).
3. **The way in**: mouth A, the toll plaza, the tunnel, the swap.
4. **The way out**: mouth B, the Hollandaise, the merge; both ways; the time test.
5. **The crooked toll**, Shabbos, the Map, the coach line, What's New → SWITCH ON.

## Sync log

- 2026-12-21 — plan + contract (landing 1).
- 2026-12-21 — landings 2–4 (OFF): the ground, both mouths, the toll (paying), the tubes, the swap both ways. As built:
  each mouth in its own lap frame u = (s − lap) × dir (A: in heading +s; B: in heading −s): slip u −60 … 20 (out to
  d 50), approach + toll plaza (u 30 … 85, three inbound lanes, booths, arms), portal at u 140, a 205 m tube stub along
  the road in a berm; the swap 40 m in. Town tubes: Dead Battery at x −160 (portal z −340, from Dead Battery Park), the
  Hollandaise at z 130 (portal x −290, off West St). Manhattan is ~1.3 × 1.5 km with the harbour + the river.
- 2026-12-21 — landing 5: the crooked toll (tailgate behind the plaza car, the Easy-Peasy pass API, talk = a honk at a
  closed booth when broke, run the arm; consequences: City Hall's ledger by mail, marks, the law's call-in), Shabbos,
  the town tubes lengthened to 1,030 m (not a shortcut: legal 207 s vs the highway 200 s), the boards per chunk (none in
  Dina's mode), What's New → **SWITCH ON**.
- **Open / next (for whoever picks this up):** a cab rank on Broadway back out (the on-foot "good way"); the "NO
  PEDESTRIANS" sign + a line at each portal for her on foot; the tube's own sound (a filtered road loop + horn echo);
  traffic inside the lap stubs; the booth people as real people models; LOW-tier tower floors; Times Square itself later.

## Hand-over (ci/tunnel part 2, 2026-12-21 ~10:30 UTC) — ON for players

**State:** SWITCH ON on main since d1073c7 (Smoke ✅ on that commit; the coordinator confirmed the live site serves it).
The one big note `manhattan-gelt-street` is in `whatsnew/notes.js`. Green on the final head: core, platform, manhattan,
manhattanground, manhattandrive, manhattantoll, manhattanpics, manhattangelt, wallststreet, finance7, financerooms,
whatsnew (+ stocks, sharedhwy, together in the run before the last small fix). The nightly full run is the next
reference; the coordinator messages if Manhattan shows red there.

**What's left (in order of what a player would notice):**
1. **Times Square** — the `timessq` block is RESERVED (data.js › LOTS, `reserved: true`: green fence + "Future Home of
   Times Square-ish" board, claim() refuses it); Broadway runs north to it and stops at the "Midtown under
   construction" barricade (inside.js). Building it = un-reserve the lot, extend Broadway past 424, its own crowd.
2. **The free lots** — every lot is claimed by ci/wallst today; a lot released later shows our COMING SOON hoarding again
   only on the next build (sync() hides on claim; there's no release event — add one if a lot ever changes hands live).
3. **The on-foot way out** — a cab rank (she can walk in Manhattan but only drive out); NO PEDESTRIANS boards + a line at
   each portal on foot.
4. **The tube's own sound**, traffic in the lap stubs, LOW-tier tower floors (Gelt St's towers on a weak phone).
5. **Rough edges I saw:** our crowd on Broadway / Broke St / Dead Battery Pl walks one file on the building side
   (`crowd.walkAt` p 1 — to clear the carts; ci/wallst is fine with it), a little regimented — a per-segment walk line
   (only near a cart) would look looser. Frame time could only be measured in software GL here (105–185 ms, not a phone
   number); the draws (≤ 180) + triangles (≤ 460 k) at Gelt St are the proxy — a real-phone check is still worth doing.

handed over.

## Status (ci/tunnel part 2, 2026-12-21 ~09:30 UTC)

**The plaza zigzag — FIXED.** Cause: the mouths' roads (slip, approach, tube floor) were drawn with the HIGHWAY's road
material, whose texture paints a double yellow, lane dashes and white edge lines at fixed uv.x. Stretched 0…1 across a
ribbon that widens (the slip's end, the plaza's widening), each trapezoid quad interpolated that paint per triangle → the
stepped "yellow" + stepped edges in the picture (the real yellow ribbons were hidden under the asphalt's polygon offset).
Now: `mouth.js › asphaltMat()` (the highway's colour + grain, NO lines, uv = world x/z), the paint as ribbons (the
double yellow + white edge lines, polygon offset −4 over the asphalt's −2), the slip's half-width eases 5.5 → 4.5 over
its last 24 m (`slipHalf`, ground + drawing), the plaza widens on a smoothstep over 22 m (`roadEdges`, ground + drawing).
Test `manhattanpics` › "the slip + approach are smooth curves" (centre + both edges every 0.5 m, both mouths: no jump,
no kink > 3 cm, plain asphalt). Pictures `3d/docs/qa/manhattan-look-*-{side,upright}.png` retaken and looked at.

**The Gelt Street look pass with ci/wallst — test `manhattangelt`** (pictures `MH_SHOTS=1 [MH_UPRIGHT=1]` →
`3d/docs/qa/manhattan-gelt-<west|east|bway|broke|green>-<day|dusk>-<side|upright>.png`): its buildings + carts + crowd
present, the look budget (128–178 draws, ≤ 460 k triangles), nothing floats, our town crowd off its lots / plaza /
carts. Found + fixed (ours): the kerb spots stood on the pavement's walk line (Broadway's cart in our walkers' path) and
`plaza1` was 2 m from Dead Battery Pl's centre — in the road. `data.js › KERBS` now sit 0.3 m inside each kerb (5.9 m
from the centre line); on Broadway / Broke St / Dead Battery Pl our walkers keep to the building side (`crowd.walkAt`).
Told ci/wallst: its knish cart's lunch line runs ACROSS the pavement (1.6 + k·0.8 m from the cart) — along the kerb
would leave the walk free.

**SWITCHED ON** (~10:00 UTC, the coordinator's conditional "on": ci/wallst's landing 3 3416e59 on main + its sentence) — the note `manhattan-gelt-street`. Was: the coordinator's "on" → flip `data.js › SWITCH.on`, the ONE note "Manhattan + Gelt Street" (with ci/wallst's
sentence, received 09:20: "Pay the toll, take the Dead Battery Tunnel and walk Gelt Street: ring-the-bell trading, a knish from a cart, and a goat statue that just eats your portfolio."; held text below), core + platform + the six manhattan tests + the friends' highway tests, land.

## Hand-over (ci/tunnel, 2026-12-21 ~07:10 UTC — context budget reached)

**State on main:** everything through landing 5 + the coordinator's switch-on fixes, **SWITCH OFF** (`data.js › SWITCH.on
= false`; `?manhattan=1` forces it). The "big" What's New note is held back. The coordinator wants ONE note "Manhattan
+ Gelt Street" at switch-on, with one sentence from ci/wallst; the held text was: "Past Midwood, take the Dead Battery
Tunnel. 8 coins at Marv's booth, and lower Manhattan is yours: Gelt Street, cabs, towers. Leave by the Hollandaise toward
Lakewood. It's not faster. It's Manhattan." (`where: "hw:manhattan"`).

**Green:** `manhattan`, `manhattanground`, `manhattandrive` (incl. wheels on asphalt every second on the way out, the
friends' zone), `manhattantoll` (incl. not a shortcut: legal 211 s ≥ highway 200 s), `manhattanpics` (car drawn + on
screen + not hidden behind anything, tube floors 0 % green, wheels on asphalt in the lap shots); core + platform at
the landing-5 head. Pictures: `3d/docs/qa/manhattan-look-*-{side,upright}.png`.

**The coordinator's last list (2026-12-21 06:45) — status:**
1. upright booth shot (camera inside the canopy) — FIXED: the canopy is 2.4 m higher; the picture test raycasts from the
   lens to her car.
2. merge on the grass — FIXED: the slip is 120 m long (≤ ~29°), 5.5 m half-width, a 60 m taper lane along the shoulder
   before it (kept narrow: Lakewood's ½-mile board stands at d 10.6 just past mouth B); the drive test samples the
   ground under her every second.
3. **the double yellow "zigzags" before the booths in `manhattan-look-plaza-upright.png` — STILL OPEN.** What's known:
   the yellow ribbons are continuous `band()`s at u −94 … 24 (the slip, following `slipD`) and u 89 … 335 (approach →
   tube) — measured, nothing between 24 and 89. The mouths now use their own SMOOTH frame (`mouth.js › smoothAt /
   smoothPoint`: heading over a ±8 m chord, because the highway's heading samples wobble) — drawing, `paved`, walls
   and the swap all use it. Yet the upright plaza picture (car at u 28, lane 0) still shows a jagged yellow pair and a
   stepped right road edge between the car and the booths. Next step: a top-down render of the plaza at a usable
   size (a tiny canvas came back from `renderer.domElement.toDataURL` — set the renderer size first, or screenshot
   with the game camera parked: `ctx.cam` has no free-cam hook) to see which mesh draws it; suspect the approach
   band's one-sided plaza widening (`w` ramps over 12 m, sampled every 3 m) and the slip band's last metres (u 20 … 24
   at d 50 vs slipD) overlapping at different heights (0.035 vs 0.045).
4. Marv visible from her seat — FIXED: a code-built collector (bigger, leaning out of the window with an arm, lit a
   little) in each booth; the people rig didn't draw in the booths (spawnPerson's model didn't render there).

**Then:** the look pass with ci/wallst (session_01U7J5HfqDaioKm2Z3UEgnJ2), the coordinator's "on", flip SWITCH + the one
note + core/platform → main.

**Open after switch-on (unchanged):** a cab rank (the on-foot way out), NO PEDESTRIANS boards + a line at each portal on
foot, the tube's own sound, traffic in the lap stubs, LOW-tier tower floors, Times Square later.

**Pitfalls learned:** never set `ctx.G.invT` in a picture test (the car blinks out of frames); `t.until` evaluates in
the page's global scope (use `__lulu3d.ctx`); a town `water` region stops the car at its edge (the tubes' water must
cover their whole length); runlocal reads the working tree live (don't edit while it runs).
