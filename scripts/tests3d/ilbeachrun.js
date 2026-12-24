// 🏃 THE TWENTY SECONDS, really run (features/ilbeach/birthday.js): the stick held, nobody moved by code. From the middle of her rows, a second and a half to understand what the whistle
// means, the rope, the sign, then up and down the rows from the water back. Eight seats are comfortable, sixteen tight, forty hopeless, running as fast as she can.
const { base, kit } = require("../lib/iltrouble.js");
module.exports = Object.assign(base("telaviv"), {
  name: "ilbeachrun",
  async run(t) {
    const K = kit(t, "telaviv"), g = t.game, D = "ctx.ilbeach.debug"; await K.boot(); await K.put(28, 93, 0, 20);
    await t.L(`import("./js/features/iltrouble/state.js").then(m => { window.__me = m.herLocal; return 1; })`);
    const run = async (n, sprint) => {
      await g(`(${D}.V.insp && 0, ${D}.fillUp(${n}, ${n}), ${D}.V.open = true, ${D}.V.next = 1e9, ${D}.V.eye = 0, ${D}.S.cold = 0, 1)`); await K.put(28, 93, 0, 20); await t.hold(7, 0); await g(`${D}.whistle()`); await t.frames(45);
      const pts = [[17.6, 95.4], [18.4, 94.2]], Z = [105.5, 100.5, 95.5, 90.5, 85.5]; for (let r = 0; r < Math.ceil(n / 8); r++) { const e = [[20.2, Z[r] + 0.9], [38.2, Z[r] + 0.9]]; pts.push(...(r % 2 ? e.reverse() : e)); } let k = 0, done = 0; if (sprint) await t.hold(7, 1);
      for (let i = 0; i < 400; i++) {
        const s = await g(`(() => { const I = ${D}.V.insp, l = window.__me(); return I && l ? [I.ph, I.t, l.x, l.z, ctx.cam.free.yaw, ${D}.V.slots.filter(q => q && q.who && q.who.hat).length, I.turned] : null; })()`); if (!s || s[0] !== "run") break; if (s[5] === n) { done = s[1]; break; }
        while (k < pts.length && Math.hypot(pts[k][0] - s[2], pts[k][1] - s[3]) < 0.8) k++; if (k >= pts.length) { await t.stick(0, 0); await t.frames(2); continue; } const dx = pts[k][0] - s[2], dz = pts[k][1] - s[3], l = Math.hypot(dx, dz), c = Math.cos(s[4]), q = Math.sin(s[4]); await t.stick(-(dx * c - dz * q) / l, -(dx * q + dz * c) / l); await t.frames(3);
      }
      await t.stick(0, 0); await t.hold(7, 0); const hats = await g(`${D}.V.slots.filter(q => q && q.who && q.who.hat).length`); await g(`(ctx.dialogOpen, 1)`); await t.L(`import("./js/core/dialog.js").then(m => { m.closeDialog(); return 1; })`); await t.L(`import("./js/features/ilbeach/birthday.js").then(m => { m.endParty(); return 1; })`); await t.frames(20); await g(`(${D}.V.busy = false, 1)`); console.log(`    ${n} seats, ${sprint ? "running" : "walking"}: ${hats} hats${done ? ` in ${done.toFixed(1)} s` : ""}`); return { hats, done };
    };
    const a = await run(8, true), aw = await run(8, false), b = await run(16, true), c = await run(40, true);
    t.check(`eight seats: comfortable (${a.done.toFixed(1)} s)`, a.done > 6 && a.done < 14.5); t.check("…even at a walk", aw.done > 0); t.check(`sixteen: tight (${b.done ? b.done.toFixed(1) + " s" : b.hats + " hats"})`, b.done ? b.done > 15.5 : b.hats >= 14); t.check(`forty: hopeless (${c.hats} hats)`, !c.done && c.hats < 24);
  },
});
