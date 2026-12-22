// Look test › 💥 ruckus: one hit photographed every few frames (wind-up, contact, flight, landing, the answer) as a contact sheet.
//   NODE_PATH=/opt/node-tools/node_modules node scripts/looktest/ruckus.js <out dir> [nature] [weapon] [hold s] [wide|tall|game] [n] [every]
const path = require("path"), fs = require("fs"), L = require("./lib.js");
(async () => {
  const [out = "/tmp/ruckus", nature = "back", weapon = "hands", hold = "1.2", shape = "wide", n = "24", every = "3", gap = "1.3"] = process.argv.slice(2);
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const tall = shape === "tall" || shape === "gametall", s = await L.open({ query: ",houseitems,moves,ruckus,crime,law,react&ruckus=1", viewport: tall ? { width: 390, height: 844 } : { width: 720, height: 400 }, scale: 1 });
  await L.toMidwood(s, ["Avenue J", 150, 1.75]); await L.timeOfDay(s, "noon");
  await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.foot.start("droveOff"), true)`);
  await s.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot"); await s.frames(20);
  await L.clean(s);
  const D = "ctx.ruckus.debug";
  // a grown-up walker a step in front of her on the sidewalk, everybody else on their way
  const r = await s.g(`(() => { const D = ${D}, f = ctx.foot.debug.F; D.FORCE.day = false; D.R.force.place = "";
    const t = D.peds().filter(p => !D.never(p) && p.kind === "walker").sort((a, b) => Math.hypot(a.x - f.pos.x, a.z - f.pos.z) - Math.hypot(b.x - f.pos.x, b.z - f.pos.z));
    const p = t.find(p => ${JSON.stringify(nature)} !== "bubbe" || p.look === "woman"); p.rkNature = ${JSON.stringify(nature)}; window.__p = p;
    const rd = ctx.town.debug.place ? null : null, c = ctx.car, h = c.h; const lx = Math.cos(h), lz = -Math.sin(h); p.x = c.pos.x + Math.sin(h) * 16 + lx * ${+process.env.OFF || -1.6}; p.z = c.pos.z + Math.cos(h) * 16 + lz * ${+process.env.OFF || -1.6}; p.h = h; f.pos.x = p.x + Math.sin(h) * 1.5; f.pos.z = p.z + Math.cos(h) * 1.5; f.lulu.obj.rotation.y = h + Math.PI; f.lulu.obj.position.set(f.pos.x, 0.05, f.pos.z); p.chatT = 9; p.lookAt = { x: f.pos.x, z: f.pos.z }; p.lookAtT = 6;
    if (${JSON.stringify(weapon)} !== "hands") ctx.houseitems.add(${JSON.stringify(weapon)}, null, false);
    return [p.look, p.type, D.never(p), !!D.aim(), t.length]; })()`);
  console.log("target", JSON.stringify(r));
  await s.frames(20);
  if (shape === "close") {
    // (1–2 m off, following the two of them: the poses)
    await s.L(`import("/3d/js/core/ctx.js").then(m => { const c = __lulu3d.ctx; let d = null; m.hook("prerender", (dt, cam) => { const p = window.__p, S = p.stunt || p, a = c.foot.pos; if (!d) { const l = Math.hypot(S.x - a.x, S.z - a.z); d = [(S.x - a.x) / l, (S.z - a.z) / l]; }
      const far = Math.hypot(S.x - a.x, S.z - a.z), flat = far > 2.6, x = flat ? S.x - d[0] * 0.6 : (S.x + a.x) / 2, z = flat ? S.z - d[1] * 0.6 : (S.z + a.z) / 2, w = 2.7, k = window.__k || 1;
      cam.position.set(x - d[1] * w * k, 1.35, z + d[0] * w * k); cam.lookAt(x, 0.95 + Math.max(0, S.y || 0) * 0.7, z); cam.fov = 52; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }, 100); })`);
  } else if (shape !== "game" && shape !== "gametall") {
    const c = await s.g(`(() => { const p = window.__p, h = ctx.car.h, m = ctx.foot.pos, sx = Math.cos(h), sz = -Math.sin(h);
      let fx = m.x - p.x, fz = m.z - p.z; const l = Math.hypot(fx, fz); fx /= l; fz /= l; const bx = p.x - fx * 1.4, bz = p.z - fz * 1.4, q = Math.abs(fx * sz - fz * sx) > 0.5 ? 1 : 1;
      return { pos: [p.x - fx * 6.6 - sx * 2.8 * q, 1.9, p.z - fz * 6.6 - sz * 2.8 * q], look: [bx, 1.1, bz] }; })()`);
    await L.pinCamera(s, { pos: c.pos, look: c.look, fov: tall ? 74 : 52, world: true, hideCar: false });
  }
  await s.g(`(ctx.hold = true, true)`);
  const step = async k => { await s.g(`(ctx.hold = false, true)`); await s.frames(k); await s.g(`(ctx.hold = true, true)`); };
  let i = 0; const log = [];
  const snap = async () => { await s.page.screenshot({ path: path.join(out, `f${String(i++).padStart(3, "0")}.jpg`), type: "jpeg", quality: 85 }); log.push(await s.g(`(() => { const D = ${D}, a = D.actorOf(window.__p); return [ctx.time.toFixed(2), D.R.mode + (D.R.tum ? "H:" + D.R.tum.ph : ""), a ? a.mode + ":" + (a.tum ? a.tum.ph : a.ph || "") : "-", a ? +a.b.S.y.toFixed(2) : 0].join(" "); })()`)); };
  await snap();
  await s.page.keyboard.down("KeyG");
  const w = Math.round(+hold * 30);
  for (let f = 0; f < w; f += 9) { await step(Math.min(9, w - f)); await snap(); }
  await s.page.keyboard.up("KeyG");
  for (let f = 0; f < +n; f++) { await step(f < 14 ? +every : Math.round(+every * 3 * +gap)); await snap(); }
  console.log(log.join("\n")); console.log("errors", s.errors.slice(0, 4));
  await s.close();
})().catch(e => { console.error(e); process.exit(1); });
