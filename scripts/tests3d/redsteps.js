// 🟥 THE RED STEPS (ci/polish-away): she climbs them (she used to walk in under them: the whole picture dark red), nothing solid lies between the lens and her, she sits, she gets up by the
// stick; and what she says to herself at night in the city isn't Midwood's quiet block.
const tsq = require("../lib/tsq.js"), q0 = tsq({});
module.exports = {
  name: "redsteps", viewport: { width: 390, height: 844 }, query: q0.Q + ",useit,memory,openworld", ...q0.save("low"),
  async run(t) {
    const g = t.game, q = tsq(t); if (!await q.there() || !await q.foot(-115, 226.5, Math.PI)) return; await t.frames(10);
    await g(`(ctx.cam.free.yaw = Math.PI, true)`); const pos = () => g(`(() => { const F = ctx.foot.debug.F, o = ctx.manhattan.origin, c = ctx.camera.position, P = window.__steps; return { x: F.pos.x - o.x, z: F.pos.z - o.z, y: F.y, air: F.air, cam: [c.x - o.x, c.y, c.z - o.z] }; })()`);
    await t.L(`import("./js/features/timessq/steps.js").then(m => (window.__steps = m.heightAt, true))`);
    const inside = async p => t.L(`__steps && __steps(${p.cam[0]}, ${p.cam[2]}) > ${p.cam[1]}`);
    let top = 0, bad = 0, sunk = 0; await t.stick(0, -1); for (let k = 0; k < 24; k++) { await t.frames(6); const p = await pos(); top = Math.max(top, p.y); if (await inside(p)) bad++; if (await t.L(`__steps(${p.x}, ${p.z}) - ${p.y} > 0.75`)) sunk++; } await t.stick(0, 0);
    t.check("she climbs the steps, near the top", top > 3.2, top.toFixed(2)); t.check("never inside them", !sunk, sunk); t.check("the lens isn't either", !bad, bad); await t.shot("redsteps-top");
    let fell = 0; await t.stick(0, 1); for (let k = 0; k < 24; k++) { await t.frames(4); const p = await pos(); if (p.air) fell++; if (await inside(p)) bad++; } await t.stick(0, 0); const d = await pos(); t.check("…and walks down again: no falling, no lens under a tread", d.y < 0.1 && fell < 2 && !bad, JSON.stringify([d, fell, bad]));
    await q.put(-109.5, 224.8, Math.PI); await t.frames(10); const seat = await g(`(() => { const p = ctx.useit.debug.pickSeat && ctx.useit.debug.pickSeat(); return p ? p.id : null; })()`); t.check("there's a free place on them to sit", seat != null, String(seat));
    if (seat != null) { await t.key("e"); await t.until(`!!__lulu3d.ctx.useit.sitting`, "she sits", 9000); await t.frames(50); await t.stick(0, -1); t.check("the stick gets her up", await t.until(`!__lulu3d.ctx.useit.sitting && __lulu3d.ctx.foot.phase === "walk"`, "up", 12000)); await t.stick(0, 0); }
    const said = await t.L(`import("./js/features/memory/talk.js").then(m => { const c = __lulu3d.ctx, h = c.daytime && c.daytime.hourNow; if (h) c.daytime.hourNow = () => 23; const o = []; for (let i = 0; i < 60; i++) o.push(m.musing()); if (h) c.daytime.hourNow = h; return { h: !!h, soup: o.filter(l => /on the whole block|geese are asleep/.test(l)).length, city: o.filter(l => /cereal box|bedtime/.test(l)).length }; })`);
    t.check("at night in the city she doesn't see one lonely light", said.h && !said.soup && said.city > 0, JSON.stringify(said));
  },
};
