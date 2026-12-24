// 👣 Her place on foot is never lost: something without a place (NaN) next to her can't take hers, and if hers breaks some other way she stands at her
// last good step and walks on. (Until 2026-12-24 one bad number froze the game for good: "reading 'base'".)
const { base, kit } = require("../lib/iltrouble.js");
module.exports = Object.assign(base("telaviv"), {
  name: "footplace",
  async run(t) {
    const K = kit(t, "telaviv"), g = t.game; await K.boot();
    const at = () => g(`(() => { const p = ctx.foot.debug.F.pos; return { x: p.x, z: p.z, ok: Number.isFinite(p.x) && Number.isFinite(p.z) }; })()`), far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    await t.frames(10); const a = await at();
    await g(`(() => { window.__bad = []; for (const c of ctx.world.activeChunks()) { const b = { x: NaN, z: NaN, r: 1, s: 0, d: 0 }; c.colliders.push(b); __bad.push([c, b]); } return 1; })()`); await t.frames(20);
    const b = await at(); t.check("something without a place is nowhere near her", b.ok && far(a, b) < 1, JSON.stringify([a, b])); await g(`(__bad.forEach(([c, b]) => c.colliders.splice(c.colliders.indexOf(b), 1)), 1)`);
    await g(`(ctx.foot.debug.F.pos.x = NaN, 1)`); await t.frames(4); const c = await at(); t.check("her place broke: she stands at her last good step", c.ok && far(b, c) < 1, JSON.stringify(c));
    await g(`(ctx.foot.debug.F.vel.set(NaN, 0, NaN), 1)`); await t.frames(4); const d = await at(); t.check("her speed broke: the same", d.ok && far(b, d) < 1, JSON.stringify(d));
    await t.stick(0, -1); await t.frames(40); await t.stick(0, 0); const e = await at(); t.check("…and she walks on", e.ok && far(d, e) > 0.5, String(far(d, e)));
  },
});
