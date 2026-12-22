// The ladder's difficulty in Pincus's Gym, no pictures: every opponent × a masher / a hammerer / somebody who reads the wind-up.  node scripts/looktest/ruckusladder.js [bouts]
const L = require("./lib.js");
(async () => {
  const N = +(process.argv[2] || 12), s = await L.open({ query: ",houseitems,moves,ruckus&ruckus=1", viewport: { width: 320, height: 200 }, scale: 1 });
  await L.toMidwood(s, ["Avenue J", 150, 1.75]); await s.g(`(ctx.traffic.config.enabled = false, ctx.foot.start("droveOff"), true)`);
  await s.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot");
  await s.g(`(ctx.ruckus.debug.FORCE.day = false, ctx.interiors.ruckusgym.enter({ exit() { } }), true)`);
  await s.until(`window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, "in the gym", 60000);
  await s.g(`(ctx.hold = true, true)`);
  console.log(await s.g(`(() => { const G = ctx.ruckus.gym, M = G.bout, rt = window.__interiors.room, out = [], b0 = rt.bubble; rt.bubble = () => { }; const done = M.done;
    for (const f of G.FOES) { const line = [f.id]; for (const pol of ["mash", "hammer", "read"]) { let win = 0, T = 0, hers = 0;
      for (let n = 0; n < ${N}; n++) { M.done = () => { }; G.start(rt, f, null); M.go = true; let t = 0, press = 0, held = 0, rolled = 0, won = null;
        while (M.on && t < 180) { const P = {}, h = M.her, o = M.foe; t += 1 / 40; const danger = o.mode === "wind" && o.w > 0.35 && !(o.n && 0) || o.mode === "charge", d = h.b ? 0 : Math.hypot(rt.lulu.obj.position.x - o.S.x, rt.lulu.obj.position.z - o.S.z);
          if (!h.b && d > 1.3) { rt.lulu.obj.position.x += (o.S.x - rt.lulu.obj.position.x) / d * 2.6 / 40 * (pol === "read" && o.open <= 0 ? 0 : 1); rt.lulu.obj.position.z += (o.S.z - rt.lulu.obj.position.z) / d * 2.6 / 40 * (pol === "read" && o.open <= 0 ? 0 : 1); }
          press -= 1 / 40; rolled -= 1 / 40;
          if (pol === "mash") { if (press <= 0) { P.item = true; press = 0.25; } }
          else if (pol === "hammer") { if (press <= 0 && !held) { P.item = true; held = 0.85; } }
          else { if (danger && rolled <= 0) { P.roll = true; rolled = 0.5; held = 0; } else if (o.open > 0.35 && !held && !h.mode) { P.item = true; held = Math.min(0.75, o.open - 0.15); } }
          M.force.held = held > 0 || !!P.item && pol === "hammer"; if (held > 0) { held -= 1 / 40; if (held <= 0) { held = 0; press = 0.4; } }
          G.tick(rt, 1 / 40, P); if (M.over && won == null) { won = M.won; T += t; hers += h.falls; } }
        if (won) win++; if (M.on) G.end(true); }
      line.push(pol + " " + Math.round(win / ${N} * 100) + "% " + (T / ${N}).toFixed(0) + "s down " + (hers / ${N}).toFixed(1)); } out.push(line.join("  |  ")); }
    rt.bubble = b0; M.done = done; M.force.held = false; return out.join("\\n"); })()`));
  console.log("errors", s.errors.slice(0, 5)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
