// 🔬 KUMQUAT PARK — THE LAB + THE LEAK (features/campus lab.js + labrules.js, ci/kumquat landing 3; golden rules 14 + 5):
//   • THE RULES (pure): one prototype a real week; Moti pays less each time while the trace risk grows; a trace costs more
//     than it paid; 2,000 players leaking every week for a year — the mean is not an income (a gamble, never a faucet)
//   • THE WAY IN: the badge gate says no without a badge (the hedge is hoppable — kind "rail"); a badge pocketed in the Pith
//     (Shiri may see: it goes back); the lab door ASKS (badge in / wait and slip in / never mind) — slipping in can be caught
//   • THE LAB: lift the cloth (the Kumquat 8), pocket it (an engineer may see: it goes back + a warrant), the plinth empty
//     after; Moti in the lot after dark buys it; a trace lands later: the clawback (never below 0) + a warrant
const path = require("path");
const SHOTS = !!process.env.CLAB_SHOTS, QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
const S0 = 16000 + 2745;
module.exports = {
  name: "campuslab",
  fast: !SHOTS,
  deviceScaleFactor: SHOTS ? 2 : 1,
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=world,campus,foot,useit,atmos,interiors,perks,together,law",
  save2d: { totalCoins: 1000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const L = `ctx.campus.debug`, LB = `ctx.campus.debug.lab`;
    const shot = async name => { if (!SHOTS) return; await g(`(ctx.foot && ctx.foot.debug && ctx.foot.debug.F && (ctx.foot.debug.F.goal = ""), true)`); await t.frames(30); await t.page.screenshot({ path: path.join(QA, `campus-lab-${name}-side.png`) }); };
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);
    const lines = async (max = 12) => { for (let i = 0; i < max; i++) { if (!await g(`ctx.dialogOpen`)) return; if (await t.L(`document.querySelectorAll("#dialog .opt").length > 0`)) return; await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(3); } };
    const optsNow = () => t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
    const pickOpt = re => t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`);
    const closeDlg = async () => { for (let i = 0; i < 12 && await g(`ctx.dialogOpen`); i++) { await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(2); if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } };
    const hot = id => g(`(() => { const h = __interiors.room.hots.find(h => h.id === ${JSON.stringify(id)}); if (!h) return null; Promise.resolve(h.action(__interiors.room, h)).catch(() => {}); return true; })()`);

    // ── the rules (pure) ──
    await step("rules", async () => {
      const R = await t.L(`import("./js/features/campus/labrules.js").then(R => {
        const o = [0, 1, 2, 3].map(n => R.offer(n)), ev = [0, 1, 2, 3].map(n => Math.round(R.ev(n)));
        let tot = 0, best = -1e9; const N = 2000;
        for (let p = 0; p < N; p++) { const s = R.sane(null); let net = 0; for (let w = 0; w < 52; w++) { s.has = true; const r = R.sell(s, Math.random(), 1e12 + w * 7 * 86400000); net += r.pay - r.cost; } tot += net; best = Math.max(best, net); }
        const s = R.sane(null), wk = "2026-12-20"; const a = R.pocket(s, wk, 0.99), b = R.pocket(s, wk, 0.99);
        const s2 = R.sane(null); const c = R.pocket(s2, wk, 0.0);
        return { o, ev, mean: Math.round(tot / N), best, a, b, c, s2, base: R.LEAK.base, bar: R.BAR.hour, rare: Math.round(R.simulate({ gapDays: 56 })), weekly: Math.round(R.simulate({ gapDays: 7, sales: 52, players: 600 })) }; })`);
      t.check("Moti pays less every time; the chance of a trace grows", R.o.every((x, i) => i === 0 || (x.pay < R.o[i - 1].pay && x.risk > R.o[i - 1].risk)), JSON.stringify(R.o));
      t.check("a trace costs more than the sale paid; each sale while they still talk about the last is worth less", R.ev[1] < R.ev[0] && R.ev[2] < R.ev[1] && R.ev[3] < 0, JSON.stringify(R.ev));
      t.check(`ci/paywell: one every two months is worth her evening (${R.rare} a sale), one every week loses (${R.weekly})`, R.rare > R.bar && R.weekly < 0);
      t.check("2,000 players leaking every week for a year: the mean is a loss, and nobody's best year is an income", R.mean < 0 && R.best < 4 * R.bar, JSON.stringify({ mean: R.mean, best: R.best }));
      t.check(`ci/crimepay: Moti's first offer is a real score once (${R.base} = ${(R.base / R.bar).toFixed(1)} honest hours, 2–4) and its EV (${R.ev[0]}) is worth the evening`, R.base >= 2 * R.bar && R.base <= 4 * R.bar && R.ev[0] > R.bar && R.ev[0] < 2.5 * R.bar, JSON.stringify(R.ev));
      t.check("one prototype a week: pocketed once, the plinth is empty after", R.a.ok && !R.a.seen && !R.b.ok, JSON.stringify([R.a, R.b]));
      t.check("seen pocketing it: it goes straight back (nothing in her pocket)", R.c.seen && !R.s2.has, JSON.stringify(R.c));
    });

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${L}.LIFE.force.hour = 12, ${L}.LIFE.force.shut = false, true)`);
    await g(`(() => { const s = ${S0} - 30, p = ctx.world.road.point(s, 20, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 20; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild(s); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.campus.debug.C.spots.some(s => s.obj)`, "the park", 60000)) return;
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
    await g(`(${LB}.S().badge = null, ${LB}.S().has = false, ${LB}.S().took = null, ${LB}.S().sold = 0, true)`);
    const put = (fn) => g(`(() => { const f = ${LB}.${fn}(), F = ctx.foot.debug.F; F.pos.set(f.x, 0, f.z); F.lulu.obj.position.copy(F.pos); return true; })()`);
    const warrants = () => g(`(ctx.law && ctx.law.warrants ? ctx.law.warrants.length : 0)`);

    // ── the way in ──
    await step("gate", async () => {
      await t.L(`import("./js/core/ctx.js").then(m => { window.__gt = []; m.on("campus:gate", e => window.__gt.push(e.ok)); return true; })`);
      await put("gateAt"); await g(`(${LB}.gate(), true)`); await t.frames(4);
      t.check("the badge gate without a badge: beep, red (and she stays outside)", await g(`window.__gt[0] === false`));
    });
    await step("badge", async () => {
      // in the Pith: the badge on the table — first Shiri sees (it goes back), then she gets away with it
      await g(`(${L}.LIFE.force.shut = false, true)`);
      const D = `${L}.DOORS.find(d => d.id === "cafe")`;
      await g(`(() => { const f = ${L}.doors.frame(${D}), F = ctx.foot.debug.F; F.pos.set(f.x, 0, f.z); F.lulu.obj.position.copy(F.pos); ${L}.doors.enter(${D}); return true; })()`);
      t.check("into the Pith", await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "campusCafe"`, "the Pith", 60000));
      t.check("a badge left on a table (a ✋ in the Pith)", await g(`__interiors.room.hots.some(h => h.id === "badge")`));
      await g(`(${LB}.LABF.force.borrow = 0, true)`);
      await hot("badge"); await lines(); await pickOpt(/pocket/i); await t.frames(6); await closeDlg();
      t.check("Shiri sees: the badge goes back to Gil", !await g(`ctx.campus.lab.badge()`));
      await g(`(${LB}.LABF.force.borrow = 0.99, true)`);
      await hot("badge"); await lines(); await pickOpt(/pocket/i); await t.frames(6); await closeDlg();
      t.check("nobody sees: Gil's badge is hers for today", await g(`ctx.campus.lab.badge()`));
      await g(`(window.__interiors.room.leave(), true)`); for (let i = 0; i < 40 && await g(`ctx.state`) !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(4); }
      await t.until(`__lulu3d.state === "footRun"`, "out", 30000);
      await put("gateAt"); await g(`(${LB}.gate(), true)`); await t.frames(4);
      t.check("the badge gate with a badge: beep, green, through", await g(`window.__gt[window.__gt.length - 1] === true`));
    });
    await step("lab", async () => {
      await put("doorAt");
      await g(`(${LB}.labDoor(), true)`); await lines();
      const o = await optsNow();
      t.check("the lab door ASKS: badge in / wait for someone / never mind", o.length === 3 && /badge/i.test(o[0]) && /wait/i.test(o[1]) && /never/i.test(o[2]), JSON.stringify(o));
      await pickOpt(/badge in/i);
      t.check("into the lab", await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "campusLab"`, "the lab", 60000));
      const B = await g(`(() => { const r = ctx.renderer, rt = __interiors.room; r.info.autoReset = false; r.info.reset(); r.render(rt.set.scene, rt.set.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; return o; })()`);
      console.log("  BUDGET the lab", JSON.stringify(B));
      await shot("room");
      await hot("cloth"); await lines(); await pickOpt(/lift/i); await t.frames(20); await shot("cloth"); await closeDlg();
      t.check("budget: the lab ≤ 90 draws, ≤ 150 k triangles", B.calls <= 90 && B.tris <= 150000, JSON.stringify(B));
      // pocket it: first an engineer sees (back on the plinth + a warrant), then nobody does
      const w0 = await warrants();
      await g(`(${LB}.LABF.force.pocket = 0, true)`);
      await hot("cloth"); await lines(); await pickOpt(/pocket/i); await t.frames(8); await closeDlg();
      t.check("seen: it's not in her pocket, and there's a warrant", !await g(`ctx.campus.lab.has()`) && await warrants() > w0, JSON.stringify({ w0, w1: await warrants() }));
      // (she was shown out — back in)
      if (await g(`ctx.state`) !== "interior") {
        await t.until(`__lulu3d.state === "footRun"`, "out", 30000);
        await put("doorAt"); await g(`(${LB}.labDoor(), true)`); await lines(); await pickOpt(/badge in/i);
        await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, "the lab again", 60000);
      }
      await g(`(${LB}.LABF.force.pocket = 0.99, true)`);
      await hot("cloth"); await lines(); await pickOpt(/pocket/i); await t.frames(8); await closeDlg();
      t.check("not seen: next year's phone is in her pocket; the plinth is empty", await g(`ctx.campus.lab.has() && !ctx.campus.lab.onPlinth()`));
      await g(`(window.__interiors && __interiors.room && __interiors.room.leave(), true)`); for (let i = 0; i < 40 && await g(`ctx.state`) !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(4); }
      await t.until(`__lulu3d.state === "footRun"`, "out", 30000);
    });
    await step("leak", async () => {
      await g(`(${LB}.LABF.force.moti = true, ${LB}.LABF.force.trace = 0, ${LB}.LABF.force.traceMs = 500, true)`);
      t.check("Moti waits in the lot after dark", await t.until(`!!__lulu3d.ctx.campus.debug.lab.LABF.moti`, "Moti", 15000));
      await g(`(() => { const M = ${LB}.LABF.moti.p.obj, sp = ${LB}.LABF.moti.sp, F = ctx.foot.debug.F, nx = Math.sin(sp.rot), nz = Math.cos(sp.rot); const ux = nz, uz = -nx; F.pos.set(M.position.x + nx * 1.3 + ux * 1.3, 0, M.position.z + nz * 1.3 + uz * 1.3); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = Math.atan2(M.position.x - F.pos.x, M.position.z - F.pos.z); if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = F.lulu.obj.rotation.y + 0.55; return true; })()`);
      if (SHOTS) { await g(`(ctx.atmos.debug.time("night"), true)`); await shot("moti"); }
      const c0 = await coins();
      await t.L(`import("./js/core/ctx.js").then(m => { window.__tr = []; window.__lk = []; m.on("campus:traced", e => window.__tr.push(e)); m.on("campus:leak", e => window.__lk.push(e)); return true; })`);
      await g(`(${LB}.moti(), true)`); await lines();
      await pickOpt(/sell/i); await t.frames(6); await closeDlg();
      const c1 = await coins();
      const lk = await g(`window.__lk[0] || null`);
      t.check("sold: Moti pays his first offer (2,400)", !!lk && lk.pay === 2400 && (c1 - c0 === 2400 || (await g(`window.__tr.length`)) > 0), JSON.stringify({ c0, c1, lk }));
      t.check("…and it's traced a moment later: the clawback + the fine (never below 0) + a warrant", await t.until(`window.__tr.length >= 1`, "the trace", 15000));
      const c2 = await coins();
      const tr = await g(`window.__tr[0]`);
      t.check("…which costs more than it paid", tr.cost > 2400 && (c0 + 2400 - c2 >= 2400 || c2 === 0), JSON.stringify({ c0, c2, tr }));
    });
  },
};
