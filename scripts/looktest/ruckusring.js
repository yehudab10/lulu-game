// Look test › 🥊 Pincus's Gym: the room, a bout, the bag.  node scripts/looktest/ruckusring.js <out dir> [wide|tall] [foe id | bag | room] [n] [every] [policy: idle|play]
const path = require("path"), fs = require("fs"), L = require("./lib.js");
(async () => {
  const [out = "/tmp/ruckusring", shape = "wide", what = "sorry", n = "24", every = "18", policy = "play"] = process.argv.slice(2);
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const s = await L.open({ query: ",houseitems,moves,ruckus,crime,law,react&ruckus=1", viewport: shape === "tall" ? { width: 390, height: 844 } : { width: 844, height: 390 }, scale: 1 });
  await L.toMidwood(s, ["Avenue J", 150, 1.75]); await s.g(`(ctx.traffic.config.enabled = false, ctx.foot.start("droveOff"), true)`);
  await s.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot");
  await s.g(`(ctx.ruckus.debug.FORCE.day = false, window.__t0 = ctx.time, true)`); await s.frames(90);
  console.log("door", await s.g(`JSON.stringify([ctx.ruckus.gym.doors, ctx.storefronts.reservedFor("ruckus:gym")])`));
  await s.g(`(ctx.interiors.ruckusgym.enter({ exit() { } }), true)`);
  await s.until(`window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, "in the gym", 60000); await s.frames(12); await L.clean(s);
  if (what === "bag") await s.g(`(() => { const o = window.__interiors.room.lulu.obj; o.position.set(-5, 0, 1.0); o.rotation.y = 0; return true; })()`);
  else if (what !== "room") await s.g(`(ctx.ruckus.gym.start(window.__interiors.room, ctx.ruckus.gym.FOES.find(f => f.id === "${what}"), () => window.__interiors.room.data.board.redraw(0)), true)`);
  await s.g(`(ctx.hold = true, true)`); const log = [];
  for (let k = 0; k < +n; k++) {
    if (what === "bag") { if (k % 4 === 0) await s.page.keyboard.down("KeyG"); if (k % 4 === 2) await s.page.keyboard.up("KeyG"); }
    else if (policy === "play") { const o = await s.g(`(() => { const M = ctx.ruckus.gym.bout; return M.on && M.go ? [M.foe.mode, M.foe.open > 0.3, M.her.mode] : null; })()`); if (o) { if (o[0] === "wind" || o[0] === "charge") { await s.page.keyboard.up("KeyG"); await s.page.keyboard.press("KeyC"); } else if (o[1]) await s.page.keyboard.down("KeyG"); else if (o[2] === "wind") await s.page.keyboard.up("KeyG"); } }
    await s.g(`(ctx.hold = false, true)`); await s.frames(+every); await s.g(`(ctx.hold = true, true)`);
    await s.page.screenshot({ path: path.join(out, `f${String(k).padStart(3, "0")}.jpg`), type: "jpeg", quality: 85 });
    log.push(await s.g(`(() => { const M = ctx.ruckus.gym.bout; if (!M.on) return "off"; const f = M.foe, h = M.her; return JSON.stringify([+M.t.toFixed(1), f.mode, f.tum ? f.tum.ph : "", +f.open.toFixed(1), "falls " + f.falls + "/" + h.falls, h.mode, h.tum ? h.tum.ph : "", h.wob]); })()`));
  }
  console.log(log.join("\n")); console.log("errors", s.errors.slice(0, 6)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
