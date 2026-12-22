// Look test › 🥧🍉 ruckus step 2: a pie, a food fight, things that break, in her own camera, photographed every few frames.
//   NODE_PATH=/opt/node-tools/node_modules node scripts/looktest/ruckusfood.js <out dir> <pie|seltzer|thing|window|stand> [tall] [n] [every] [kind]
const path = require("path"), fs = require("fs"), L = require("./lib.js");
(async () => {
  const [out = "/tmp/ruckusfood", what = "pie", shape = "wide", n = "20", every = "8", kind = "melons"] = process.argv.slice(2);
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const s = await L.open({ query: ",houseitems,moves,ruckus,crime,law,react&ruckus=1", viewport: shape === "tall" ? { width: 390, height: 844 } : { width: 720, height: 400 }, scale: 1 });
  await L.toMidwood(s, ["Avenue J", 150, 1.75]); await L.timeOfDay(s, "noon");
  await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.foot.start("droveOff"), true)`);
  await s.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot"); await s.frames(30); await L.clean(s);
  const D = "ctx.ruckus.debug";
  await s.g(`(${D}.FORCE.day = false, ${D}.R.force.place = "", window.__ev = [], ${D}.ON.push((e, d) => window.__ev.push(e + ":" + (d.what || d.how || ""))), true)`);
  if (what === "pie" || what === "seltzer") {
    console.log(await s.g(`(() => { const D = ${D}, f = ctx.foot.debug.F, h = ctx.car.h, c = { x: ctx.car.pos.x, z: ctx.car.pos.z }, L = D.offers(f.pos.x, f.pos.z, 200).slice(0, 7).map(o => o.p);
      const lx = Math.cos(h), lz = -Math.sin(h), at = (p, a, b) => { p.x = c.x + Math.sin(h) * a + lx * b; p.z = c.z + Math.cos(h) * a + lz * b; p.chatT = 6; p.holdT = 6; p.h = h + Math.PI; };
      at(L[0], 17, 3.6); [[20, 5.5], [21, 2.5], [18, 6.6], [19, 5], [18, 1.6], [21, 4.4]].forEach((q, i) => L[i + 1] && at(L[i + 1], q[0], q[1])); window.__p = L[0]; L[0].rkNature = "back";
      f.pos.x = c.x + Math.sin(h) * 12 + lx * 3.6; f.pos.z = c.z + Math.cos(h) * 12 + lz * 3.6; f.lulu.obj.rotation.y = h; ctx.cam.free.recentre && ctx.cam.free.recentre(h); ctx.houseitems.debug.clear && ctx.houseitems.debug.clear(); ctx.houseitems.add("${what}", null, false); return JSON.stringify([L.length, !!D.aim()]); })()`));
  } else {
    console.log(await s.g(`(() => { const D = ${D}, f = ctx.foot.debug.F, k = ${JSON.stringify(what === "window" ? "window" : kind)}, me = f.pos, o = D.things.filter(o => o.kind === k).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]; if (!o) return JSON.stringify(D.things.map(o => o.kind));
      window.__o = o; f.pos.x = o.x + o.n.x * 1.7 + o.u.x * 0.5; f.pos.z = o.z + o.n.z * 1.7 + o.u.z * 0.5; const h = Math.atan2(o.x - f.pos.x, o.z - f.pos.z); f.lulu.obj.rotation.y = h; ctx.cam.free.recentre && ctx.cam.free.recentre(h + 0.5); ctx.houseitems.debug.clear(); if (${what !== "stand"}) ctx.houseitems.add("pan", null, false); return JSON.stringify([o.id, o.f, D.things.length]); })()`));
  }
  await s.frames(45); await s.g(`(ctx.hold = true, true)`);
  let i = 0; const log = [], snap = async () => { await s.page.screenshot({ path: path.join(out, `f${String(i++).padStart(3, "0")}.jpg`), type: "jpeg", quality: 85 }); log.push(await s.g(`JSON.stringify([+ctx.time.toFixed(1), ${D}.ACT.map(a => a.mode).join(), window.__ev.splice(0).join(" ")])`)); };
  const step = async k => { await s.g(`(ctx.hold = false, true)`); await s.frames(k); await s.g(`(ctx.hold = true, true)`); };
  await snap(); if (what !== "stand") { await s.page.keyboard.down("KeyG"); await step(26); await snap(); await s.page.keyboard.up("KeyG"); }
  for (let f = 0; f < +n; f++) { await step(f < 4 ? 4 : +every); await snap(); }
  console.log(log.join("\n")); console.log("errors", s.errors.slice(0, 4)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
