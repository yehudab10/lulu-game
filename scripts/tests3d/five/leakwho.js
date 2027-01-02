// 🧹 TOWN ↔ HIGHWAY, OVER AND OVER, and a long drive round Midwood: nothing piles up (ci/leak — see leaks.js). On main before
// it, every town she entered left its near cars, the parking course, a clip, a stroller + ~14 materials behind for good.
const holders = require("../../lib/holders.js"), probe = require("../../lib/leakprobe.js"), { LEAK, wheel, cruise, drive, enterTown, streets, leaveTown } = require("../../lib/leaktrips.js");
const LOOPS = +(process.env.LEAKS_LOOPS || 6), MIN = +(process.env.LEAKS_TOWN_MIN || 2);
module.exports = (name, off) => Object.assign({ name, async run(t) {
  const P = await probe(t); await t.L(`(() => { const S = __lulu3d.ctx.THREE.Skeleton.prototype, o = S.computeBoneTexture; window.__bt = []; S.computeBoneTexture = function () { const r = o.apply(this, arguments); let n = []; for (let b = this.bones[0]; b; b = b.parent) if (b.name) n.push(b.name); const e = new Error().stack.split("\\n").slice(2).map(l => l.trim().replace(/https?:[^ ]*\\/3d\\//, "").slice(0, 70)); window.__bt.push({ u: this.boneTexture.uuid, f: __lulu3d.ctx.frames, n: n.slice(0, 7).join(" < "), b: this.bones.length, e: e.filter(l => !/three.module/.test(l)).slice(0, 9).join(" | ") }); return r; }; return 1; })()`); const lost = async w => console.log("   LOST " + w, JSON.stringify(await t.L(`[...__leak.up].filter(([u, e]) => e.k === "tex" && !e.ref.deref()).map(([u, e]) => [e.is, e.made, window.__bt.find(b => b.u === u)])`), null, 1)); if (off) await t.L(`import('./js/core/lampshade.js').then(m => { m.SHADES.on = false; return 1; })`); console.log('   SHADES', await t.L(`import('./js/core/lampshade.js').then(m => m.SHADES.on)`)); await P.snap(); await lost("start"); 
  await wheel(t);
  if (!await cruise(t)) return;
  let first = null, last = null;
  for (let i = 1; i <= LOOPS; i++) {
    if (!await enterTown(t, i % 2 ? "midwood" : "lakewood")) return;
    await streets(t, i, 1);
    await leaveTown(t);
    await t.game(`(window.__pd = 34, true)`);
    await drive(t, 10);
    last = await P.snap(); if (i === 2) first = last;          // (each town seen once: from here on nothing is new)
    console.log(`   trip ${i}: ` + P.line(last)); await lost(i);
  }
  probe.judge(t, last, 'x');
} }, LEAK);
