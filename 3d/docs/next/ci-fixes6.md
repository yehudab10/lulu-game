# ci/fixes6 — two owner bugs (2026-12-06)

Plan:
1. Bug A ("give back the car you borrowed first" on a teleport home): one shared helper `features/foot/teleport.js`
   (`teleportCar()`): a borrowed ride (under her or left beside her) stays where it stands as a parked car
   (foot's new `ctx.foot.leaveRide()`, the same "keep=false, F.car=null" cars' getIn uses); her own car fine → comes
   along as today; wrecked / gone → `ctx.cars.leaveBehind()` records it where cars says, then `ctx.cars.pickHome()`
   (the SAME pick a new day makes, refactored out of cars' runStart) → a car at home, or Ima's minivan.
   goto.js drops the two car lines; land() and the hotel cab's land() use the helper; friends' JOIN uses leaveRide.
   Test `scripts/tests3d/gohome.js`.
2. Bug B (invisible moving town cars): a probe (`scripts/tests3d/carsvisible.js`) over Midwood + Lakewood,
   day / night, LOW / MEDIUM / HIGH, driving + on foot, a phone page; per moving car within 80 m: drawn?
   (parent chain visible, geometry, material opacity, layers, frustum vs real position, instanced slot) — log the
   failing condition, fix the cause.

3. Bug C (owner: "I bought a tushla and the car kinda never came into my possession"): a car bought at a highway
   dealer stands on the dealer's forecourt (`features/dealers/deliver.js`, `ctx.cars.delivered`), a stray "with" is
   repaired to "home" on load. Test `carbought`.

Bug B — what it was (found by script):
- LOW draws its moving town minivans (`town/cars.js` › `townLowCars`, since b93a41e55, worldlook2 2026-12-05) and its
  highway fleet (`lowfleet.js`, since df88f5ca4, worldlook3) in the kerb cars' code-built build — with the kerb cars'
  SEE-THROUGH material (`carshape.js` › `nearMaterial`, 1f8dbfc66: a parked car between the lens and her thins out in a
  2.2 m → 0.75 m tube). So a van driving between the camera and her (a van passing behind her on the sidewalk, a car
  tailgating hers) was cut away whole. Fix: `nearMaterial(truck, solid)` — the moving cars' meshes take the same look
  without the cut; parked cars keep it. The test holds a van in the tube and compares pictures with / without it:
  old material 0 (gone), now 40–47.
- MEDIUM / HIGH: no moving car undrawn — ~20 probe passes (both towns, 3 levels, noon driving + night on foot), and
  every "offender" they logged traced (a setter trap on each car's `visible`, with the camera) to the probe's own
  teleport (the hop); after the probe's fix two full passes, 0 in ~1,600 looks. The hop: the lens jumps, `lodDrivers` re-judges every 3rd step and the
  harness can sit on one step for many browser frames — the probe now ignores 12 steps after a cut and needs a car
  missing ≥ 9 steps + 2 drawn frames. Ruled out: pool reuse (traffic.add resets visible), FarLod parts, the `c.hit` race,
  stale holders of a pooled body (TT / C.cars — every write traced: only `lodDrivers`), layers, frustum bounds.
- towntraffic2 (reported failing): failed on main in two runs on 2026-12-05 (47486830250 "the stop reaches A's
  screen", 47471694579 "the van stops before her, closest 1.5 m") — two-screen claim / stop timing, not drawing; green
  in the three main full-suite runs since (47503076548, 47534783673, 47549518568).

Left: —
