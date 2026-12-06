// 🎥 CAMGARAGE (ci/fixes7 — the owner, 2026-12-06: "when Lulu takes a car from her mom's garage there's an annoying camera
// view bug … as she pulls out of the garage, the camera chips in some povs for 2 secs").
// From ✋ GET IN at Ima's to ~4 s of driving away, the picture is ONE continuous move: the door shot → (whoever owns the
// camera while the car is by the garage) → ONE glide to the chase lens. A "tick" hook records every game step (the camera
// as the step before drew it): its position, where it looks, its fov, the car.
//   SMOOTH    no jump > 0.6 m in a step against the car (what the eye sees: the camera's step less the car's own)
//   ONE MOVE  until the glide to the chase lens has ended (+ 0.5 s), the camera's height and its distance to the car each
//             change direction at most once (a swing one way and then back counts: > 0.2 m in height, > 1 m in distance
//             — the chase lens' own distance breathes up to ~0.8 m as she speeds up and brakes; the old door shot → kerb
//             shot → chase flick moved metres)
//   ON HER    the car's middle stays on the screen every step (it's what the camera looks at)
// Her own car in the driveway (driver's side · the passenger side · in a hurry), driven out forward + reversed; and a car
// of hers picked from Ima's kerb / driveway (features/cars). Upright 390×844 and sideways 844×390.
const JUMP = 0.6, REV_H = 0.2, REV_D = 1.0;
const PROBE = `Promise.all([import("./js/core/ctx.js"), import("three")]).then(([M, THREE]) => {
  if (window.__cg) return true;
  const ctx = M.ctx, R = window.__cg = { on: false, rows: [] }, v = new THREE.Vector3(), f = new THREE.Vector3();
  M.hook("tick", () => {
    if (!R.on) return;
    const cam = ctx.camera, car = ctx.car; cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    v.set(car.pos.x, 0.9, car.pos.z).project(cam); cam.getWorldDirection(f);
    R.rows.push({ f: ctx.frames, st: ctx.state, ph: ctx.foot && ctx.foot.active ? ctx.foot.phase : "", p: cam.position.toArray(), fov: +cam.fov.toFixed(1),
      scr: [+v.x.toFixed(2), +v.y.toFixed(2), v.z < 1 ? 1 : 0], car: [car.pos.x, car.pos.z], dir: f.toArray(), cd: +Math.min(99, ctx.cam.carClipD).toFixed(2), bl: ctx.cam.blending, cut: ctx.cam.cutFrame >= ctx.frames - 1 });
  }, -100);
  return true;
})`;
function reversals(xs, REV) {
  let dir = 0, hi = xs[0], lo = xs[0], n = 0;
  for (const x of xs) {
    if (dir >= 0) { if (x > hi) hi = x; if (x < hi - REV) { if (dir > 0) n++; dir = -1; lo = x; } }
    if (dir <= 0) { if (x < lo) lo = x; if (x > lo + REV) { if (dir < 0) n++; dir = 1; hi = x; } }
  }
  return n;
}
function analyse(all) {
  const rows = all.slice(12);      // (from the get-in shot on: the cut / 0.35 s glide INTO it is camfix's business)
  let jump = 0, at = null;
  for (let i = 1; i < rows.length; i++) { const a = rows[i - 1].p, b = rows[i].p, ca = rows[i - 1].car, cb = rows[i].car, j = Math.hypot(b[0] - a[0] - (cb[0] - ca[0]), b[1] - a[1], b[2] - a[2] - (cb[1] - ca[1])); if (j > jump) { jump = j; at = [rows[i].st, rows[i].ph, rows[i].f]; } }
  // (one move = the handover: from the get-in shot until the glide to the chase lens has ended + 0.5 s; after that the
  //  chase lens' own lag as she speeds up and brakes is camsteady's business)
  let last = 0; rows.forEach((r, i) => { if (r.bl) last = i; });
  const mv = rows.slice(0, Math.min(rows.length, last + 16));
  const hy = mv.map(r => r.p[1]), di = mv.map(r => Math.hypot(r.p[0] - r.car[0], r.p[2] - r.car[1]));
  const off = rows.filter(r => !r.scr[2] || Math.abs(r.scr[0]) > 0.95 || Math.abs(r.scr[1]) > 0.95);
  const states = []; for (const r of rows) { const s = r.st + (r.ph ? ":" + r.ph : ""); if (states[states.length - 1] !== s) states.push(s); }
  return { n: rows.length, jump: +jump.toFixed(2), at, hRev: reversals(hy, REV_H), dRev: reversals(di, REV_D), off: off.length, offAt: off.slice(0, 3).map(r => [r.st, r.ph, r.scr]),
    hy: [+Math.min(...hy).toFixed(2), +Math.max(...hy).toFixed(2)], di: [+Math.min(...di).toFixed(2), +Math.max(...di).toFixed(2)], cuts: rows.filter(r => r.cut).length, states };
}

module.exports = {
  name: "camgarage",
  viewport: { width: 390, height: 844 },
  query: "&enable=world,foot,day,town,decor,homes,cardoors,lulu,banter,life,highwaylook,storefronts,interiors,cars,shops,garage",
  save2d: { totalCoins: 400, cruiseUnlocked: true, ownedSkins: ["pink", "purple"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.cars.debug";
    await t.L(PROBE);
    await t.click(/PLAY/);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 8000);
    await t.frames(30);
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
    const home = async () => {
      await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.onegame.home(), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home again", 12000);
      await t.frames(30);
    };
    /** Stand a step back from a car's door (side 1 = driver's / left, −1 = the passenger's), the camera behind her. */
    const standBy = (c, side) => g(`(() => { const F = ctx.foot.debug.F, c = ${c}, h = c.h, s = ${side}; F.pos.set(c.x + s * Math.cos(h) * 2.6 - Math.sin(h) * 1.2, 0.05, c.z - s * Math.sin(h) * 2.6 - Math.cos(h) * 1.2); F.vel.set(0, 0, 0);
        F.lulu.obj.position.set(F.pos.x, 0.05, F.pos.z); ctx.cam.free.reset(Math.atan2(c.x - F.pos.x, c.z - F.pos.z)); return true; })()`);
    const all = [];
    const run = async (label, { side = 1, hurry = false, gear = "gas", car = "ctx.foot.parkedCar", act = null, shot = false, gas = 40 }) => {
      if (process.env.CAMGARAGE_PICK && !new RegExp(process.env.CAMGARAGE_PICK).test(label)) return null;
      await standBy(car, side);
      await t.frames(30);
      await t.L(`(window.__cg.rows = [], window.__cg.on = true)`);
      if (hurry) await t.hold(5);
      if (act) await g(act); else await t.tap(0);
      if (hurry) await t.hold(5, 0);
      await t.until(`__lulu3d.state !== "footRun"`, `${label}: she's in`, 6000);
      // (out of the driveway and across the street: gas ~1.3 s (~0.8 s from the kerb: the other side is near), then the brake — not into whatever stands across it; reversing:
      //  back ~1 s toward the garage door, then let go)
      if (gear === "gas") { await t.hold(7, 1); await t.frames(gas); if (shot) await t.shot(`garage-${shot}-out`); await t.hold(7, 0); await t.hold(6, 1); await t.frames(15); await t.hold(6, 0); await t.frames(65); }
      else { await t.hold(6, 1); await t.frames(30); if (shot) await t.shot(`garage-${shot}-back`); await t.hold(6, 0); await t.frames(90); }
      await t.L(`(window.__cg.on = false)`);
      const rows = await t.L(`window.__cg.rows`);
      if (process.env.CAMGARAGE_DUMP) require("fs").writeFileSync(process.env.CAMGARAGE_DUMP + "-" + all.length + ".json", JSON.stringify(rows));
      const a = analyse(rows); a.label = label; all.push(a);
      console.log(`    · ${label}: ${JSON.stringify(a)}`);
      t.check(`${label}: no camera jump > ${JUMP} m in a step (${a.jump} at ${JSON.stringify(a.at)})`, a.jump <= JUMP, JSON.stringify(a));
      t.check(`${label}: one move — height turns ≤ 1 (${a.hRev}), distance turns ≤ 1 (${a.dRev})`, a.hRev <= 1 && a.dRev <= 1, JSON.stringify(a));
      t.check(`${label}: the car is on screen every step (${a.off} off)`, a.off === 0, JSON.stringify(a.offAt));
      return a;
    };
    for (const [w, h] of [[390, 844], [844, 390]]) {
      const o = w < h ? "upright" : "sideways";
      await t.page.setViewportSize({ width: w, height: h });
      await home();
      await run(`${o} · her car, driver's side, out forward`, { side: 1, shot: o });
      if (process.env.CAMGARAGE_ONE) break;
      await home();
      await run(`${o} · her car, passenger side, out forward`, { side: -1 });
      await home();
      await run(`${o} · her car, in a hurry, out forward`, { side: 1, hurry: true });
      await home();
      await run(`${o} · her car, driver's side, reversing`, { side: 1, gear: "rev" });
      // a car of hers picked at Ima's (features/cars: her other cars stand in the driveway / along the kerb)
      await home();
      await g(`(${D}.S.migrated || ${D}.migrate(), ${D}.track(), ${D}.syncProps(), true)`);
      const other = await g(`["pink", "purple"].find(k => k !== ctx.car.skinKey)`);
      const has = await g(`(() => { const p = ${D}.S.props[${JSON.stringify(other)}]; return !!(p && ctx.traffic.cars.includes(p.c)); })()`);
      if (t.check(`${o}: her other car (${other}) stands at Ima's`, has)) {
        await run(`${o} · her other car picked at Ima's, out forward`, { side: 1, car: `(p => ({ x: p.c.x, z: p.c.z, h: p.c.h }))(${D}.S.props[${JSON.stringify(other)}])`, act: `ctx.cars.getIn(${JSON.stringify(other)})`, gas: 24 });
      }
    }
    console.log("    CAMGARAGE " + JSON.stringify(all.map(a => [a.label, a.jump, a.hRev, a.dRev, a.off])));
  },
};
