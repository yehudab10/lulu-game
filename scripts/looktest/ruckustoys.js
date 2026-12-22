// Look test › 🥒 ruckus step 4 in her own camera, a strip of frames.  node scripts/looktest/ruckustoys.js <out dir> <what> [tall] [n] [every]
//   what: sling | glove | hose | cannon | cake | back:<one of them> | peel | rake | mypeel | piano | pianoback | fishel | deal | caught
const path = require("path"), fs = require("fs"), L = require("./lib.js");
(async () => {
  const [out = "/tmp/ruckustoys", what0 = "sling", shape = "wide", n = "15", every = "8"] = process.argv.slice(2);
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const s = await L.open({ query: ",houseitems,moves,ruckus,crime,law,react&ruckus=1", viewport: shape === "tall" ? { width: 390, height: 844 } : { width: 844, height: 390 }, scale: 1 });
  await L.toMidwood(s, ["Avenue J", 150, 1.75]); await L.timeOfDay(s, "noon"); await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.foot.start("droveOff"), true)`);
  await s.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot"); await s.frames(30); await L.clean(s);
  const D = "ctx.ruckus.debug", bk = what0.startsWith("back:"), what = bk ? what0.slice(5) : what0, gun = ["sling", "glove", "hose", "cannon", "cake"].includes(what), dist = { sling: 9, cannon: 10, hose: 5.5, glove: 4, cake: 1.7 }[what] || 3;
  await s.g(`(${D}.FORCE.day = false, ${D}.R.force.place = "", ${D}.toys.TY.force.back = ${bk || what === "pianoback"}, ${D}.toys.TY.force.steal = false, window.__ev = [], ${D}.ON.push((e, d) => window.__ev.push(e + ":" + (d.what || d.how || ""))), true)`);
  await s.g(`(() => { for (const p of ${D}.peds()) if (${D}.never(p) === "child") { p.x += 900; p.holdT = 999; } return true; })()`);
  if (gun || what === "peel" || what === "rake" || what === "mypeel") {
    console.log(await s.g(`(() => { const D = ${D}, f = ctx.foot.debug.F, h = ctx.car.h, c = { x: ctx.car.pos.x, z: ctx.car.pos.z }, L = D.offers(f.pos.x, f.pos.z, 200).slice(0, 5).map(o => o.p), lx = Math.cos(h), lz = -Math.sin(h);
      const at = (p, a, b) => { p.x = c.x + Math.sin(h) * a + lx * b; p.z = c.z + Math.cos(h) * a + lz * b; p.chatT = 9; p.holdT = 9; p.h = h + Math.PI; };
      at(L[0], 12 + ${dist}, 3.6); [[2, 1.2], [3.2, -1], [1.4, 2.4], [3, 2]].forEach((q, i) => L[i + 1] && at(L[i + 1], 12 + ${dist} + q[0], 3.6 + q[1])); window.__p = L[0]; L[0].rkNature = "back";
      f.pos.x = c.x + Math.sin(h) * 12 + lx * 3.6; f.pos.z = c.z + Math.cos(h) * 12 + lz * 3.6; f.lulu.obj.rotation.y = h; ctx.cam.free.recentre && ctx.cam.free.recentre(h); ctx.houseitems.debug.clear(); ctx.houseitems.add("${what === "mypeel" ? "peel" : what}", null, false); return JSON.stringify([L.length, !!D.aim()]); })()`));
  } else if (what.startsWith("piano")) {
    console.log(await s.g(`(() => { const D = ${D}, f = ctx.foot.debug.F, o = D.things.find(o => o.kind === "piano"); if (!o) return "no piano"; const c = D.toys.ropeAt(o), L = D.offers(f.pos.x, f.pos.z, 200).slice(0, 2).map(o => o.p); L.forEach((p, i) => { p.x = o.x + i * 0.7 - 0.3; p.z = o.z + i * 0.5 - 0.3; p.chatT = 9; p.holdT = 9; p.h = o.h; });
      f.pos.x = c.x + o.u.x * 0.6 + o.n.x * 0.9; f.pos.z = c.z + o.u.z * 0.6 + o.n.z * 0.9; const h = Math.atan2(o.x - f.pos.x, o.z - f.pos.z); f.lulu.obj.rotation.y = h; ctx.cam.free.recentre && ctx.cam.free.recentre(h + 0.35); return JSON.stringify([o.id, o.f, L.length]); })()`));
  } else console.log(await s.g(`(() => { const D = ${D}, f = ctx.foot.debug.F, o = D.toys.FI.at; if (!o) return "no Fishel"; f.pos.x = o.x + o.n.x * 1.9 + o.u.x * 0.3; f.pos.z = o.z + o.n.z * 1.9 + o.u.z * 0.3; const h = Math.atan2(o.x - f.pos.x, o.z - f.pos.z); f.lulu.obj.rotation.y = h; ctx.cam.free.recentre && ctx.cam.free.recentre(h + 0.4); return JSON.stringify([o.id, o.f]); })()`));
  await s.frames(45); await s.g(`(ctx.hold = true, true)`);
  let i = 0; const log = [], step = async k => { await s.g(`(ctx.hold = false, true)`); await s.frames(k); await s.g(`(ctx.hold = true, true)`); };
  const snap = async () => { await s.page.screenshot({ path: path.join(out, `f${String(i++).padStart(3, "0")}.jpg`), type: "jpeg", quality: 85 }); log.push(await s.g(`JSON.stringify([+ctx.time.toFixed(1), ${D}.ACT.map(a => a.mode + "/" + (a.tum ? a.tum.ph : "")).join(), ${D}.R.mode, ${D}.R.tum ? ${D}.R.tum.ph : "", window.__ev.splice(0).join(" ")])`)); };
  await snap();
  if (gun) { await s.page.keyboard.down("KeyG"); await step(26); await snap(); await s.page.keyboard.up("KeyG"); }
  else if (what === "peel" || what === "rake") { await s.page.keyboard.press("KeyG"); await step(18); await snap(); await s.g(`(() => { const D = ${D}, o = D.toys.TR[0], p = window.__p, f = ctx.foot.debug.F, h = f.lulu.obj.rotation.y; if (!o) return "none"; f.pos.x -= Math.sin(h) * 2.2; f.pos.z -= Math.cos(h) * 2.2; o.t = 9; p.x = o.x; p.z = o.z; p.h = h + Math.PI; return true; })()`); }
  else if (what === "mypeel") { await s.page.keyboard.press("KeyG"); await step(18); await snap(); await s.g(`(${D}.toys.TR[0].t = 9, true)`); await s.page.keyboard.down("KeyW"); }
  else if (what.startsWith("piano")) await s.g(`(${D}.toys.drop(), true)`);
  else if (what !== "fishel") { await s.g(`(${D}.toys.deal(), true)`); await step(12); await snap(); if (what === "caught") { await s.page.keyboard.press("Digit4"); } }
  for (let f = 0; f < +n; f++) { await step(f < 4 ? 4 : +every); if (f === 6 && what === "mypeel") await s.page.keyboard.up("KeyW"); await snap(); }
  console.log(log.join("\n")); console.log("errors", s.errors.slice(0, 4)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
