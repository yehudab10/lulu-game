// 🛍️ SHOPPERS GO IN AND OUT OF THE SHOPS THROUGH THEIR DOORS (coordinator 2026-12-04) — Midwood, on foot, offline.
//   IN    a customer walks up the sidewalk to an open shop's door, the door swings open, she steps in and is gone
//   OUT   the door opens and someone steps OUT of the shop (hidden until then — no pop-in) and walks off along the sidewalk
//   PLAN  each shop's slot plan is a pure function of (shop, slot) — the same on every screen online
//   BUDGET ≤ 3 at once; nothing left behind when she leaves the town
const SD = "ctx.shoppers.debug";
module.exports = {
  name: "shoppers",
  viewport: { width: 1280, height: 720 },
  query: "&enable=foot,town,law,world,homes,storefronts,shops,atmos,useit",
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.invT = 9999, ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.freeze(true), true)`);
    await g(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood's models", 120000)) return;
    await g(`(ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "in midwood", 60000)) return;
    await g(`(ctx.foot.start("droveOff"), true)`);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000);
    // an open shop with a moving door
    const shop = await g(`(() => { const L = ctx.doors.list(); for (const f of ctx.storefronts.fronts()) { if (!f.door || f.state !== "open") continue;
        const d = L.find(d => Math.hypot(d.x - f.door.x, d.z - f.door.z) < 7); if (d) return { id: f.id, name: f.name, x: d.x, z: d.z, nx: d.nx, nz: d.nz, i: d.i }; } return null; })()`);
    if (!t.check("Midwood has an open shop with a door that moves", !!shop, JSON.stringify(shop))) return;
    // stand across the street from it, looking at its door
    const look = async () => g(`(() => { const F = ctx.foot.debug.F, l = Math.hypot(${shop.nx}, ${shop.nz}) || 1, nx = ${shop.nx} / l, nz = ${shop.nz} / l, x = ${shop.x} + nx * 11 + nz * 3, z = ${shop.z} + nz * 11 - nx * 3;
        F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.camFree = true; ctx.cam.free.yaw = Math.atan2(${shop.x} - x, ${shop.z} - z); ctx.cam.free.pitch = 0.18; ctx.cam.free.idle = 0; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    await look(); await t.frames(20);
    await t.L(`(window.__dl0 = __lulu3d.ctx.doors.debug.D.log.length, true)`);

    // ── IN ──
    t.check("a customer starts down the sidewalk toward its door", await g(`${SD}.start(${JSON.stringify(shop.id)}, "in", 1)`));
    const sIn = await g(`(() => { const s = window.__mine = ${SD}.SP.list[${SD}.SP.list.length - 1]; return { vis: s.p.obj.visible, d: Math.hypot(s.p.obj.position.x - ${shop.x}, s.p.obj.position.z - ${shop.z}) }; })()`);
    t.check(`…starting ${sIn.d.toFixed(1)} m off along the sidewalk, not at the door`, sIn.d > 8, JSON.stringify(sIn));
    let opened = false, gone = false;
    for (let k = 0; k < 60 && !gone; k++) {
      await t.frames(10);
      opened = opened || await g(`ctx.doors.debug.D.log.slice(window.__dl0 || 0).some(e => e.ev === "open" && e.why === "shopper" && e.i === ${shop.i})`).catch(() => false) || await t.L(`__lulu3d.ctx.doors.debug.D.log.slice(window.__dl0).some(e => e.ev === "open" && e.why === "shopper" && e.i === ${shop.i})`);
      if (k === 14) await t.shot("shoppers-walks-in");
      gone = await g(`!${SD}.SP.list.includes(window.__mine)`);      // (HER, not "nobody at all": the shops send customers of their own by the clock)
    }
    t.check("…the shop's door swings open for her", opened);
    t.check("…and she goes in (gone, inside)", gone);

    // ── OUT ──
    // (the door is shut again first: one still open from the last customer isn't opened a second time. By the clock, not by the log's length: it keeps 40 lines)
    await t.until(`(s => !s || s.target === 0)(__lulu3d.ctx.doors.debug.D.live.get(${shop.i}))`, "the door shuts behind her", 20000);
    await t.L(`(window.__dt0 = __lulu3d.ctx.time - 0.02, true)`);
    t.check("someone comes out of the shop", await g(`${SD}.start(${JSON.stringify(shop.id)}, "out", -1)`));
    const o0 = await g(`(() => { const s = window.__mine = ${SD}.SP.list[${SD}.SP.list.length - 1]; return { vis: s.p.obj.visible, opened: s.opened }; })()`);
    t.check("…hidden inside until the door opens (no pop-in)", !o0.vis || o0.opened, JSON.stringify(o0));
    await t.frames(40);
    await t.shot("shoppers-steps-out");
    const o1 = await g(`(() => { const s = window.__mine; if (!${SD}.SP.list.includes(s)) return null; const l = Math.hypot(${shop.nx}, ${shop.nz}) || 1; const out = ((s.p.obj.position.x - ${shop.x}) * ${shop.nx} + (s.p.obj.position.z - ${shop.z}) * ${shop.nz}) / l; return { vis: s.p.obj.visible, out: +out.toFixed(2) }; })()`);
    const opened2 = await t.L(`__lulu3d.ctx.doors.debug.D.log.some(e => e.t >= window.__dt0 && e.ev === "open" && e.why === "shopper" && e.i === ${shop.i})`);
    t.check("…the door opened and she's out on the sidewalk, walking off", opened2 && !!o1 && o1.vis && o1.out > 0.5, JSON.stringify({ opened2, o1 }));

    // ── PLAN + BUDGET ──
    const pl = await g(`[${SD}.planOf("midwood:x", 12345), ${SD}.planOf("midwood:x", 12345)]`);
    t.check("a shop's slot plan is a pure function of (shop, slot) — the same on every screen", JSON.stringify(pl[0]) === JSON.stringify(pl[1]));
    for (let k = 0; k < 5; k++) await g(`${SD}.start(${JSON.stringify(shop.id)}, "out", 1)`);
    t.check("never more than 3 shoppers at once", await g(`${SD}.SP.list.length <= ${3}`), String(await g(`${SD}.SP.list.length`)));
    await g(`(ctx.foot.end && ctx.foot.end("test"), ctx.town.leave("reset"), true)`);
    await t.frames(10);
    t.check("…and none left behind when she leaves the town", await g(`${SD}.SP.list.length === 0`));
  },
};
