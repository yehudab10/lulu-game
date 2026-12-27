// 🔁 TWO FRIENDS A LAP APART (ci/bugs-together, 2026-12-25). The highway is a loop; every friend is on whatever lap her own run has got to. A at metre 5000, B
// one lap further round at the same spot: each is drawn beside the other (they were 15 km apart, on the road and in town, though the map showed them in one
// place), on foot too, the car left behind too; a game started by one has its places where the other can drive to; B gets into A's car and out again.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 24000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
module.exports = {
  name: "friendslaps", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); let B = null; const A = hostPage(t);
    try {
      const OUT = `["playing","footRun"].includes(ctx.state)`; await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await A.until(OUT, "her run"); await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "the group", 60000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`);
      B = await guestPage(t, "B", save("Babka Baron"), `${Q}&party=${code}&with=${ua}`, VP, LOW); await B.until(`ctx.party.connected && ${OUT} && !ctx.party.joining`, "in the group", 120000); const ub = await B.game(`ctx.party.uid`), all = [A, B];
      const WHEEL = `(() => { if (ctx.law && ctx.law.hold) ctx.law.hold(9999); if (ctx.foot.active) { const p = ctx.foot.pos; ctx.foot.drive({ own: true, x: p.x, z: p.z, h: 0 }); } if (ctx.town.active) ctx.town.leave("reset"); return 1; })()`;
      const put = s => `(() => { const p = ctx.world.road.point(${s}, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = 1.75; ctx.car.vF = ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild(${s}); ctx.party.respawned(); return 1; })()`;
      const near = (P, u, m = 25) => P.until(`(r => !!r && r.shown && Math.hypot(r.x - (ctx.foot.active ? ctx.foot.pos : ctx.car.pos).x, r.z - (ctx.foot.active ? ctx.foot.pos : ctx.car.pos).z) < ${m})(ctx.party.remoteCar("${u}"))`, "beside her", 20000), dist = (P, u) => P.game(`(r => r && [r.shown, r.foot, Math.round(Math.hypot(r.x - ctx.car.pos.x, r.z - ctx.car.pos.z))])(ctx.party.remoteCar("${u}"))`);
      const each = f => Promise.all(all.map((P, i) => f(P, i ? ua : ub)));
      await each(async P => { await P.game(WHEEL); await P.until(`ctx.state === "playing"`, "at the wheel", 30000); }); await A.game(put(5000)); await B.game(put(21012));
      t.check("on the road, one lap apart, twelve metres between them: each has the other beside her", (await each((P, u) => near(P, u))).every(Boolean), JSON.stringify(await each(dist)));
      t.check("…and the pointers say so", (await each((P, u) => P.game(`(l => !!l && l.dist < 30)(ctx.together.locate("${u}"))`))).every(Boolean));

      t.check("B gets into A's car: she stays on her own lap, beside where she was", await B.game(`ctx.openworld.ride("${ua}")`) === "" && await A.until(`!(ctx.party.remoteCar("${ub}") || {}).shown`, "in the car", 20000) && await B.until(`Math.abs(ctx.car.s - 21000) < 60`, "her own lap", 10000), JSON.stringify(await B.game(`[ctx.openworld.riding, ctx.car.s]`)));
      await sleep(900); await B.game(`(ctx.openworld.hopOut({ moving: false }), 1)`); t.check("…and out: on her feet beside it, on both screens", await B.until(`!ctx.openworld.riding && Math.abs(ctx.car.s - 21000) < 60`, "out", 20000) && (await each((P, u) => near(P, u))).every(Boolean), JSON.stringify(await each(dist)));

      await each(P => P.game(WHEEL)); await each(P => P.L(`__lulu3d.ctx.town.load("lakewood").then(() => 1)`)); await A.game(put(5000)); await B.game(put(21012)); await each(P => P.game(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })`));
      const O = await each(P => P.game(`[ctx.town.id, ctx.town.plan.ORIGIN.z]`)); t.check("both in Lakewood, on two laps", O.every(o => o[0] === "lakewood") && Math.abs(O[0][1] - O[1][1]) > 10000, JSON.stringify(O));
      t.check("each has the other beside her in town", (await each((P, u) => near(P, u, 40))).every(Boolean), JSON.stringify(await each(dist)));
      await B.game(`(ctx.foot.start("parked"), 1)`); await B.until(`ctx.foot.phase === "walk"`, "B walks", 30000); t.check("B out of her car: A sees her on foot, and the car she left", await A.until(`(r => !!r && r.shown && !!r.foot)(ctx.party.remoteCar("${ub}")) && (p => Math.hypot(p[0] / 10 - ctx.car.pos.x, p[1] / 10 - ctx.car.pos.z) < 60)(ctx.party.peer("${ub}").x.pc || [1e9, 1e9])`, "on foot", 20000));

      const why = await A.game(`ctx.openworld.start("pin")`); await B.until(`ctx.openworld.game && ctx.openworld.game.ph === "in"`, "the invitation", 20000); await B.game(`ctx.openworld.join()`); await A.game(`(ctx.openworld.game && ctx.openworld.game.ph === "in" && ctx.openworld.debug.claim("owgo", ctx.openworld.game.n), 1)`);
      await each(P => P.until(`ctx.openworld.game && ctx.openworld.game.ph === "go"`, "the race is on", 30000)); const pins = await each(P => P.game(`(g => { const l = ctx.town.plan.local(g.pin.x, g.pin.z); return [g.pin.name, Math.round(l.x), Math.round(l.z)]; })(ctx.openworld.game)`));
      t.check("a race A starts: the pin stands at one place in the town, on both screens", why === "" && pins[0][0] === pins[1][0] && Math.hypot(pins[0][1] - pins[1][1], pins[0][2] - pins[1][2]) < 3 && Math.abs(pins[1][2]) < 1500, JSON.stringify([why, pins])); await A.game(`(ctx.openworld.end(), 1)`); await sleep(600);

      await each(P => P.game(WHEEL)); await A.game(put(5000)); await B.game(put(29000)); await sleep(1500); await B.game(`ctx.openworld.warpTo("${ua}")`); t.check("B, half a lap away, catches up with A: they are side by side", (await each((P, u) => near(P, u, 45))).every(Boolean), JSON.stringify(await each(dist)));
    } catch (e) { t.check("friendslaps threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } relay.kill(); }
  },
};
