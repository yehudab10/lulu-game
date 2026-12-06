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

Left: —
