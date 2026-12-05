# ci/worldlook3 — the world, judged harshly, round 3 (Shabbos 2026-12-05)

## Landed (each on its own, local gates green unless noted)
1. **Hero kerb cars** (39b6511e) — `town/nearcars.js › HERO`: the ≤ 6 nearest parked cars within 12 m of the lens are a 2nd
   instanced draw of the finer build (`carshape.js › nearSoup(s, true)`, ≈ 1250 tris: 16-sided wheels, rounded tyre, 8-point
   body ring). Every near wheel's hub is drawn round in the shader (`uWheel`: tyre band, rim lip, 5 spokes, cap); a sky
   line along each window top. A lifted car is the hero build (not LOW). `?herocars=0`.
2. **LOW** (df88f5ca) — the ≤ 8 nearest kerb cars within 14 m of the LENS are the near build (10 m from the lens was only
   ~6 m past her); LOW highway traffic = the code-built shapes + a new BOX TRUCK (`carshape.js › TRUCK`, `3d/js/lowfleet.js`,
   2 instanced draws; hit / scripted cars stay real). `?lowfleet=0`.
3. **The pickup coin** (524a50af) — `core/coin.js`: one 96-tri disc + a patched material for every coin mesh (struck face:
   rim, embossed star, milled edge, glint); `coinPose` = slow spin + bob, 0.7× on foot, a 0.3 s pop. What's new: shiny-coins.
4. **Midwood's campus** (d3688fa8) — `landmarks.js › dressCampus`: dressed piers + plaques (the whole parody name on ONE
   plaque — coordinator's rule), railings, monument, plaza + flagpole, trees / benches / lamps. Merged, 0 draws, ≈ 4k tris.
5. **Porch frames at the lens** (adeed7a8) — `seethrough.js › FRAME_FLAG` for Midwood house porches (Trim + low Roof
   vertices), near ring only (gone inside 4.6 m, whole past 4.9 m — a blink, no big stippled post).
6. **Road puddle** — `roadevents/construction.js › pudMats`: the flat blue circle → water (irregular rim, the road through
   its edge, sky reflection, wet lip, ripples, glint). Cosmetic only. Test `roadpatch`.

Tests added: `worldlook3`, `coinlook`, `collegelook`, `lensclear` (pictures only), `roadpatch`. Pictures:
`3d/docs/qa/worldlook3-{before,after}-*-2026-12-05.png`.

## Budgets after (local)
Midwood driving 120.8k (≤ 120k + her car's extra — TIGHT, don't add there), Lakewood 121k, attached 123k / 125k, precinct
115k / 105k ≤ 132.5k, night LOW 108–117k / MEDIUM 109–118k ≤ 120k (nightlife varies ±12k run to run on main itself).

## Left
1. **Rest area on foot by the building**: the camera is pushed into a top-down / against-the-wall view (`lensclear` › rest-*
   pictures). Looks like the on-foot orbit's clip vs. the lot building's two rows of r 3.4 circles + low things the camera
   is allowed over (`foot/jump.js › camClip`, `core/camera.js › orbit`). Not changed (camera code — risky late in the day).
2. **Airport red** (not mine, not airport's): at the JFK kerb on MEDIUM the highway chunks draw +14 draws / +24.8k tris over
   LOW = highwaylook's per-chunk roadside mesh seen from the landside → 150k > 137.5k. Fix belongs to highwaylook (skip /
   cut the roadside inside the airport zone, `ctx.airport.at`). Reported to the coordinator.
2b. JFK kerb (f81f7681): `highwaylook/index.js › cutRoadside` — in the landside its roadside is drawn only within 160 m →
   kerb MEDIUM 150.2k → 134.9k. The airport test's "cruiser leans into her" group fails on plain main too (not this).
2c. **nightlife** (CI 123k LOW / 124k MEDIUM vs local ~108–117k): the night view's breakdown (`NIGHT_DEBUG=1`) — Midwood's
   merged town 94.3k fixed; what VARIES run to run: `lodFar` (far traffic: 26–32k), skinned crowd (NpcSkin / woman /
   delivery skins: 5k → 25k by who's out), lifted kerb cars (`town:pkcar:*`: a crowd bumping the kerb lifts several).
   Capped the last: ≤ 2 lifted cars in the hero build (parked.js), 7.5k → 5.3k. MEDIUM now 120.0k / LOW 112k locally —
   still on the edge; the real lever is a cap on far traffic LODs or skinned people in view (not mine — the crowd's /
   traffic's owners).
3. `places` › "lakewood: back out of the court" times out now and then (on main too; redsweep4 has it).
4. Hero cars: the black car's body still reads a little flat at noon (dark paint = little light to shape it); a subtle
   panel highlight on dark paints would help.
- (late) The shared see-through fade is sharpened (seethrough.js: k = smoothstep(0.3, 0.7, k) before the dither): trees / poles / kerb cars / porches are nearly whole or nearly gone, the stippled band a thin edge (the coordinator: a pine as green static in camfix's talk shot).
