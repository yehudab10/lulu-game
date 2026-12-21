// 💸 THE HIGH LIFE on Gelt Street's kerb (features/highlife › street.js + wallst/street.js's two side doors — ci/highlife,
// roadmap 77 B): with Manhattan on, the Gevaldik Grill's red door (the bank tower's lot) and the Stubborn Goat's green door
// (the regulator's lot) stand on the street and walk in; Tick & Tock's watch window + a town car idle on free kerb spots
// (cheap: a handful of draws); the street talks like it; the shine man's rumour (half true — a real ctx.stocks.move).
// Pictures 844×390 + 390×844 of the Grill's door and the kerb.
const path = require("path");
module.exports = {
  name: "highlifestreet",
  viewport: { width: 844, height: 390 },
  query: "&enable=world,foot,town,homes,atmos,manhattan,interiors,perks,together,banter,wallst,highlife,stocks,phone,community",
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, O = "ctx.wallst.debug.out.OUT";
    if (!await g(`!!(ctx.manhattan && ctx.manhattan.debug && ctx.manhattan.debug.go)`)) { t.check("skipped: no Manhattan on this branch", true); return; }
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.highlife.debug.reset(), ctx.highlife.debug.FORCE.holy = false, true)`);
    await g(`(window.__mhIn = null, ctx.manhattan.debug.go({ x: 66, z: -100, h: Math.PI / 2 }, 0).then(r => (window.__mhIn = r)), true)`);
    if (!await t.until(`window.__mhIn === true`, "in Manhattan", 120000)) return;
    await t.frames(30);
    const B = await g(`(() => { const S = ${O}.S; if (!S) return null; const names = []; S.group.traverse(o => { if (/^HL/.test(o.name)) names.push(o.name); }); return { doors: S.doors.map(d => d.id), stands: names }; })()`);
    t.check("the Grill's and the Goat's side doors are on the street", !!B && B.doors.includes("grill") && B.doors.includes("goat"), JSON.stringify(B));
    t.check("Tick & Tock's window + a town car on the kerb", !!B && B.stands.includes("HLWatchWindow") && B.stands.includes("HLTownCar"), JSON.stringify(B && B.stands));
    const draws = await g(`(() => { let n = 0; ${O}.S.group.traverse(o => { if (o.isMesh && /^HL(Watch|Town)/.test((o.parent && o.parent.name) || "")) n++; }); return n; })()`);
    t.check(`…cheap: ${draws} meshes for both`, draws > 0 && draws <= 10);
    t.check("the street talks like it (our lines among wallst's GREET)", await g(`ctx.highlife.street.talks()`));
    // on foot at the Grill's door
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
    const d = await g(`(() => { const D = ${O}.S.doors.find(d => d.id === "grill"); return { x: D.x + D.fx * 3.2, z: D.z + D.fz * 3.2, h: Math.atan2(-D.fx, -D.fz) }; })()`);
    await g(`(() => { const p = ctx.manhattan.toWorld(${d.x}, ${d.z}), F = ctx.foot.debug.F; F.pos.set(p.x, 0, p.z); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${d.h}; F.h = ${d.h}; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = ${d.h}; return true; })()`);
    await t.frames(40);
    await t.shot("door-sideways");
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(24); await t.shot("door-upright");
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(8);
    // the kerb: stand by the town car
    const c = await g(`(() => { let o = null; ${O}.S.group.traverse(x => { if (x.name === "HLKerb") o = x; }); if (!o) return null; const p = o.position; return { x: p.x, z: p.z }; })()`);
    if (c) {
      await g(`(() => { const p = ctx.manhattan.toWorld(${c.x} + 4, ${c.z} + 3), F = ctx.foot.debug.F; F.pos.set(p.x, 0, p.z); F.lulu.obj.position.copy(F.pos); const h = Math.atan2(-4, -3); F.lulu.obj.rotation.y = h; F.h = h; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = h; return true; })()`);
      await t.frames(40);
      await t.shot("kerb-sideways");
    }
    // the shine man's rumour: a real tip half the time
    await g(`(ctx.highlife.street.SX.force.true = true, true)`);
    const r1 = await g(`ctx.highlife.street.rumour()`);
    const st = await g(`ctx.highlife.debug.S.rumour`);
    t.check(`the shine man: "${r1.slice(0, 60)}…"`, /Psst|nervous/.test(r1));
    if (st) {
      t.check("…a TRUE rumour moved the ticker for real (ci/stocks logged it)", await g(`(ctx.stocks.debug.S.ev[${JSON.stringify(st.t)}] || []).some(e => /shoeshine/.test(e.why))`));
      await g(`(ctx.highlife.street.SX.force.true = false, true)`);
      const r2 = await g(`ctx.highlife.street.rumour()`);
      t.check(`…the next shine he says it was right ("${r2.slice(0, 50)}…")`, /Told you/.test(r2));
    }
  },
};
