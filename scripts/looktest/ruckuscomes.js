// Look test › 🚪 what comes to her, in motion: a contact sheet of frames.  node scripts/looktest/ruckuscomes.js <out dir> wide|tall grudge|collect|walk|mug [n] [every]
const path = require("path"), fs = require("fs"), L = require("./lib.js");
(async () => {
  const [out = "/tmp/ruckuscomes", shape = "wide", what = "grudge", n = "24", every = "14"] = process.argv.slice(2);
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const s = await L.open({ query: ",houseitems,moves,ruckus,crime,law,react&ruckus=1", viewport: shape === "tall" ? { width: 390, height: 844 } : { width: 844, height: 390 }, scale: 1 });
  await L.toMidwood(s, ["Avenue J", 150, 1.75]); await L.timeOfDay(s, "noon"); await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.foot.start("droveOff"), true)`);
  await s.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot"); await s.frames(60); await L.clean(s);
  const D = "ctx.ruckus.debug", kind = what === "walk" ? "collect" : what;
  console.log("near", await s.g(`(() => { const D = ${D}, f = ctx.foot.debug.F; D.FORCE.day = false; D.R.force.place = ""; ctx.G.hearts = 3; D.S.mem.gr = 1; D.S.mem.grT = 1; D.CM.tab.clear(); D.CM.tab.add(45);
    for (const p of D.peds()) if (D.never(p) === "child" && Math.hypot(p.x - f.pos.x, p.z - f.pos.z) < 60) p.x += 500;
    const h = ctx.foot.facing, L = D.offers(f.pos.x, f.pos.z, 400).map(o => o.p).filter(p => p.kind === "walker").sort((a, b) => (a.look === "woman") - (b.look === "woman")).slice(0, 4);
    L.forEach((p, i) => { p.x = f.pos.x + Math.sin(h) * (6.5 + i) + Math.cos(h) * (i - 1.5) * 1.6; p.z = f.pos.z + Math.cos(h) * (6.5 + i) - Math.sin(h) * (i - 1.5) * 1.6; p.holdT = 5; p.chatT = 5; }); return L.length; })()`));
  await s.frames(2); console.log("come", await s.g(`${D}.come("${kind}")`)); await s.g(`(ctx.hold = true, true)`); const log = [];
  for (let k = 0; k < +n; k++) {
    if (what === "walk" && k === 9) await s.page.keyboard.down("KeyS"); if (what === "walk" && k === 15) await s.page.keyboard.up("KeyS");
    if (what === "grudge" && k === 15) await s.page.keyboard.down("KeyG"); if (what === "grudge" && k === 18) await s.page.keyboard.up("KeyG");
    await s.g(`(ctx.hold = false, true)`); await s.frames(+every); await s.g(`(ctx.hold = true, true)`);
    await s.page.screenshot({ path: path.join(out, `f${String(k).padStart(3, "0")}.jpg`), type: "jpeg", quality: 85 });
    log.push(k + " " + await s.g(`JSON.stringify([${D}.ACT.map(a => [a.mode, a.ph || "", a.tum ? a.tum.ph : "", +Math.hypot(a.b.S.x - ctx.foot.pos.x, a.b.S.z - ctx.foot.pos.z).toFixed(1)].join(" ")), ${D}.R.mode, ${D}.R.tum ? ${D}.R.tum.ph : ""])`));
  }
  console.log(log.join("\n")); console.log("errors", s.errors.slice(0, 6)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
