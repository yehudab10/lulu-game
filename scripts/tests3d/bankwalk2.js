// 🌙 THE BANK JOB'S OTHER ROADS, PLAYED (with the stick, see bankwalk): after hours round the back from the street, out by the back door with a bag,
// Shmulik out front with her car (15 % his) · then a quiet getaway with somebody who knew her name, driven over the real state line: the federal file.
const lib = require("../lib/bankplay.js");
module.exports = {
  name: "bankwalk2", viewport: { width: 390, height: 844 }, query: "&enable=town,law,heist,foot,interiors,feds,atmos,streets",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, B = lib(t), V = `ctx.heist.debug.play`, p = `${V}.p`, until = (c, l, ms = 60000) => t.until(`(ctx => ${c})(__lulu3d.ctx)`, l, ms), coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), need = (l, r) => { t.check(`${l} (${r.t} s)`, r.ok, r.why); return r.ok; };
    await B.run(); await B.town("lakewood"); const go = await lib.walker(t);
    await g(`(ctx.law.hold(999), ctx.feds.debug.reset(), ${V}.K.know = {}, ${V}.PL.force = { guest: "" }, ctx.atmos.debug.time("night"), ctx.atmos.debug.freeze(true), true)`); await t.frames(5);
    console.log("    the hour:", await g(`ctx.daytime.hourNow()`));
    // ── she knows the back door from a visit; the job is on, Shmulik has the car ──
    await B.car(10.8); await B.foot(); await g(`(() => { const F = ctx.foot.debug.F, s = ctx.town.spot("bank"); F.pos.x = s.x + s.nx * 3; F.pos.z = s.z + s.nz * 3; return true; })()`); await t.frames(5);
    const lab = () => g(`(s => s && s.ent ? String(typeof s.ent.label === "function" ? s.ent.label() : s.ent.label) : "")(ctx.foot.debug.interactables())`);
    t.check("an ordinary evening: the front door is the front door", !/BACK/.test(await lab()), await lab());
    // (planned the way a player does: inside, at the vault, "get ready first", Shmulik)
    if (!await B.inside()) return; await t.frames(5); await B.use("bkBack"); await B.talk(); await B.use("vault"); const said = await B.talk(/Get ready first/, /Shmulik/); t.check("☎️ Shmulik is in: 15%", said.some(x => /not married/.test(x)), said.slice(-1)[0]);
    await g(`(window.__interiors.room.leave(), true)`); await until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "out again"); await t.frames(20);
    const sp = await g(`(s => ({ x: s.x, z: s.z, nx: s.nx, nz: s.nz, ux: s.ux, uz: s.uz }))(ctx.town.spot("bank"))`), at = (n, u = 0) => [sp.x + sp.nx * n + sp.ux * u, sp.z + sp.nz * n + sp.uz * u];
    need("a few steps back from the door", await go("foot", { x: at(4)[0], z: at(4)[1], near: 0.6 })); const l2 = await lab(); await t.shot("night-street");
    if (!need("🌙 and in, on her own feet", await go("foot", { x: at(-3)[0], z: at(-3)[1], near: 0.2, until: "interior" }))) return; await until(`!!${p}`, "the night job", 30000);
    t.check("🌙 it's the night bank: dark, no teller, no line, Mrs. Pachter with her mop", await g(`${p}.o.night && !window.__interiors.room.byId.teller.p.obj.visible && window.__interiors.room.byId.line0.name === "Mrs. Pachter" && window.__interiors.room.set.hemi.intensity < 0.7`), l2); await g(`(${p}.guard.sleep = 9, true)`); /* (he sleeps through this one: a guard who wakes is bankplay's business) */ await t.frames(100);
    if (!need("🔓 to the dial in the dark", await go("hot", { id: "jDial" }))) return; await t.tap(0); if (!need("the dial, by ear, two numbers unknown", await go("dial", {}, 90))) return; if (!need("💪 the door", await go("pull", {}, 60))) return; await until(`${p}.open`, "open", 5000); await t.frames(70);
    if (!need("💰 a bag", await go("hot", { id: "jTake" }))) return; await t.tap(0); await until(`${p}.bags === 1`, "one bag", 6000); await t.frames(20);
    if (!need("🚪 to the back door", await go("hot", { id: "jBackDoor" }))) return; const car0 = await g(`ctx.foot.debug.F && ctx.foot.debug.F.car && ({ x: ctx.foot.debug.F.car.stub.x, z: ctx.foot.debug.F.car.stub.z })`); await t.tap(0); await until(`ctx.state === "footRun"`, "out the back", 20000); await t.frames(20); await t.shot("night-back");
    const w = await g(`(s => ({ c: ctx.foot.parkedCar, p: { x: ctx.foot.pos.x, z: ctx.foot.pos.z }, ph: ctx.heist.job && ctx.heist.job.phase, cut: ctx.heist.job && ctx.heist.job.cut, s: { x: s.x, z: s.z } }))(ctx.town.spot("bank"))`);
    t.check("she's round the side, one bag, nobody the wiser", Math.hypot(w.p.x - w.s.x, w.p.z - w.s.z) > 6 && w.ph === "quiet", JSON.stringify(w)); t.check(`🚗 Shmulik is double-parked right where she comes out (${Math.hypot(w.c.x - w.p.x, w.c.z - w.p.z).toFixed(0)} m)`, Math.hypot(w.c.x - w.p.x, w.c.z - w.p.z) < 12, JSON.stringify([car0, w.c]));
    if (!need("to the car he brought", await go("foot", { x: w.c.x, z: w.c.z, near: 2.3 }))) return; const k = await g(`(s => s ? s.kind : "")(ctx.foot.debug.interactables())`); t.check(`✋ it's her own car (${k})`, k === "own"); await t.tap(0); await until(`ctx.state === "playing"`, "in it", 15000);
    const cp = await g(`({ x: ctx.car.pos.x, z: ctx.car.pos.z })`); t.check("…and it stands where he left it", Math.hypot(cp.x - w.c.x, cp.z - w.c.z) < 1.5, JSON.stringify([cp, w.c]));
    await g(`(ctx.heist.job.out.named = true, true)`);          // (as if the school friend had been at the window)
    const c0 = await coins(); await g(`(() => { const s = ctx.town.spot("bank"); ctx.car.place(s.x - s.ux * 130, s.z - s.uz * 130, Math.atan2(-s.ux, -s.uz)); return true; })()`); await t.frames(5); need("away down Main St", await go("drive", { pts: [at(10.8, -200)], v: 14 }, 30)); await until(`!ctx.heist.job`, "paid", 9000);
    const got = await coins() - c0, full = await t.L(`import("./js/features/heist/rules.js").then(async R => { const D = await import("./js/features/heist/data.js"); return R.takeOf("lakewood", D.PLANS[0], 0, 1); })`); t.check(`💰 his 15% is off: ${got} of ${full}`, Math.abs(got - full * 0.85) <= 6);
    // ── over the state line, no chase, driven ──
    await g(`(ctx.town.leave("highway"), true)`); await t.frames(20); if (await B.state() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
    await g(`(() => { const p = ctx.world.road.point(10660, -1.75, {}), c = ctx.car; ctx.traffic.config.enabled = false; ctx.traffic.clear(); c.place(p.x, p.z, p.h + Math.PI); c.s = 10660; c.d = -1.75; c.vx = c.vz = 0; ctx.cam.snap(); return true; })()`); await t.frames(10);
    const pts = await g(`[10630, 10605, 10580, 10540].map(s => { const p = ctx.world.road.point(s, -1.75, {}); return [p.x, p.z]; })`); const st0 = await g(`ctx.feds.state`); need("she drives over the line", await go("drive", { pts, v: 22 }, 40)); await t.frames(5);
    const f = await g(`({ st: ctx.feds.state, f: ctx.feds.file })`); t.check(`🕴️ ${st0} → ${f.st}: one line in the federal file, the bank job and what it was worth`, st0 === "NJ" && f.st === "NY" && (f.f.facts || []).filter(x => x.what === "BANK HEIST" && x.loot === got).length === 1, JSON.stringify(f));
  },
};
