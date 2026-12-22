// Look test › 🌪️ the bar brawl, in her own camera.  node scripts/looktest/ruckusbar.js <out dir> [wide|tall] [watch|in|pull] [n] [every]
const path = require("path"), fs = require("fs"), L = require("./lib.js");
(async () => {
  const [out = "/tmp/ruckusbar", shape = "wide", what = "watch", n = "24", every = "24"] = process.argv.slice(2);
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const s = await L.open({ query: ",houseitems,moves,ruckus,crime,law,react&ruckus=1", viewport: shape === "tall" ? { width: 390, height: 844 } : { width: 720, height: 400 }, scale: 1 });
  await L.toMidwood(s, ["Avenue J", 150, 1.75]); await s.g(`(ctx.traffic.config.enabled = false, ctx.foot.start("droveOff"), true)`);
  await s.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot");
  await s.g(`(ctx.ruckus.debug.FORCE.day = false, ctx.interiors.bar.enter({ exit() { } }), true)`);
  await s.until(`window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, "in the bar", 60000); await s.frames(12); await L.clean(s);
  console.log(await s.g(`(() => { const r = window.__interiors.room, f = r.spots.dancefloor; window.__r = r; window.__at = d => { const D = r.data.brawl, x = D ? D.x : f.x, z = D ? D.z : f.z, o = r.lulu.obj; o.position.set(x + d, 0, z - d * 0.35); r.entry = null; o.rotation.y = Math.atan2(-d, d * 0.35); ctx.cam.free.recentre(o.rotation.y); }; window.__at(3.4); const ok = ctx.ruckus.brawl.start(r); return JSON.stringify([ok, f.x, f.z]); })()`));
  await s.g(`(ctx.hold = true, true)`); let i = 0; const log = [];
  for (let k = 0; k < +n; k++) {
    if (k === 7 && what !== "watch") await s.g(`(window.__at(2), true)`);
    if (k === 7 && what === "in") { await s.page.keyboard.down("KeyG"); }
    if (what === "pull" && (k === 7 || k === 10)) await s.g(`(window.__r.hots.find(h => h.id === "brawl").action(window.__r), true)`);
    await s.g(`(ctx.hold = false, true)`); await s.frames(+every); await s.g(`(ctx.hold = true, true)`); if (k === 8) await s.page.keyboard.up("KeyG");
    await s.page.screenshot({ path: path.join(out, `f${String(i++).padStart(3, "0")}.jpg`), type: "jpeg", quality: 85 });
    log.push(await s.g(`(() => { const D = window.__r.data.brawl; return JSON.stringify(D ? [D.ph, +D.t.toFixed(1), D.inside.map(q => q.id).join(), D.fly.length, D.home.length, !!D.her] : "over"); })()`));
  }
  console.log(log.join("\n")); console.log("errors", s.errors.slice(0, 4)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
