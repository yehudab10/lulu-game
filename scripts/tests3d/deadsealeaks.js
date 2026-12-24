// 🧹 EIN KVETCH in and out, five times (ci/il-sea): the water, the hills, the salt, the regulars, the mud on her: nothing stays behind.
const probe = require("../lib/leakprobe.js"), { LEAK, kitDone } = require("../lib/leaktrips.js");
module.exports = Object.assign({ name: "deadsealeaks", async run(t) {
  const g = t.game, P = await probe(t), W = "__lulu3d.ctx.deadsea.debug";
  await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.ctx.deadsea.in() && __lulu3d.state === "footRun"`, "there", 120000)) return;
  const trip = async i => {
    await g(`(window.__go = null, ctx.deadsea.go("water").then(v => window.__go = !!v), true)`); if (!await t.until(`window.__go === true && __lulu3d.ctx.foot.phase === "walk"`, "there " + i, 60000)) return false;
    await g(`(ctx.deadsea.debug.C.force.shut = false, ctx.deadsea.debug.start(true), true)`); await t.frames(12); await g(`(ctx.deadsea.debug.M.cov.fill(1), ctx.deadsea.debug.sting({ x: 8, z: -52 }), true)`); await t.frames(14);
    await g(`(ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(6); return !(await g(`ctx.deadsea.in()`)); };
  for (let i = 0; i < 2; i++) if (!await trip(i)) return; if (!await kitDone(t)) return; const a = await P.snap(); console.log("   after 2: " + P.line(a));
  for (let i = 2; i < 7; i++) if (!await trip(i)) return; const c = await P.snap(); console.log("   after 7: " + P.line(c));
  const had = new Map(a.mat.rows.map(r => [r.slice(1, 4).join(" "), r[0]])); for (const r of c.mat.rows) { const d = r[0] - (had.get(r.slice(1, 4).join(" ")) || 0); if (d > 0) console.log(`   +${d} ${r.slice(1, 4).join(" ").slice(0, 260)}`); }
  t.check("five more visits: no geometry left behind", c.geo.held <= a.geo.held + 3, `${a.geo.held} → ${c.geo.held}`);
  t.check("no texture left behind", c.tex.held <= a.tex.held + 3, `${a.tex.held} → ${c.tex.held}`);
  t.check("materials stay flat", c.mat.held <= a.mat.held + 4, `${a.mat.held} → ${c.mat.held}`);
  t.check("the eyelids are gone with her", await t.L(`!document.querySelector(".ds-voices")`)); void W;
} }, LEAK, { query: "&enable=town,foot,homes,atmos,deadsea,clothes,useit,interiors&abroad=il&town=deadsea", fast: false });
