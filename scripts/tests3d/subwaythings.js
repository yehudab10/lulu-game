// 🥨 THINGS TO DO DOWN THERE (roadmap 87 step 4, ci/subway): a forgotten bag → the booth (or its owner finds her); the paper with the real
// market; her seat for a lady; a hand in a full car, stopped or not (it can't take much, it never gives); the busker, the chips, the man with
// the stick; the little door under Broadway → the first station, and back. SW_SHOTS=1 writes pictures (as subwaylook; SW_UPRIGHT=1).
const path = require("path"), trip = require("../lib/subway.js");
const SHOTS = !!process.env.SW_SHOTS, UP = !!process.env.SW_UPRIGHT, OUT = process.env.SW_DIR || path.join(__dirname, "..", "..", "3d", "docs", "qa");
const make = far => ({
  name: far ? "subwaythingsfar" : "subwaythings", viewport: UP ? { width: 390, height: 844 } : { width: 960, height: 540 }, deviceScaleFactor: +process.env.SW_DSF || (SHOTS ? 2 : 1),
  query: "&enable=town,useit,foot,homes,atmos,cars,law,cityhall,manhattan,timessq,adspend,stocks,qtrain,interiors,perks,react,subway",
  save2d: { totalCoins: 400, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: SHOTS ? "high" : "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), A = `ctx.subway.debug.acts`, CAR = `__lulu3d.ctx.qtrain.debug.CAR.rt`, C = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), S = () => g(`ctx.subway.debug.S3`);
    const snap = async n => { if (SHOTS) await t.page.screenshot({ type: "jpeg", quality: 84, path: path.join(OUT, `subway-${n}-${UP ? "upright" : "side"}.jpg`) }); };
    if (!await q.midwood()) return;
    if (!far) {
      const odds = await g(`(() => { const n = {}; for (let i = 0; i < 3000; i++) { const m = ${A}.momentOf("k" + i, 8, false) || "none"; n[m] = (n[m] || 0) + 1; const h = ${A}.momentOf("k" + i, 8, true); if (h === "purse" || h === "bag") n.bad = 1; } return n; })()`);
      t.check("half the trains just ride; no hands and no lost bags on Shabbos", odds.none > 1400 && odds.paper > 300 && odds.bag > 150 && odds.seat > 250 && odds.purse > 150 && !odds.bad, JSON.stringify(odds));
      let first = true; const ride = async m => {
        await g(first ? `(${A}.DBG.act = null, ${A}.DBGM.m = "${m}", ctx.qtrain.debug.board("manhattan", "things"), true)` : `(() => { ${A}.DBGM.m = "${m}"; const Q = ctx.qtrain.debug.Q; Q.car++; Q.hop = { t: 1, said: 9, ready: true }; window.__old = ctx.qtrain.debug.CAR.rt; window.__old.leave(); return true; })()`); first = false;
        if (!await t.until(`${CAR} && ${CAR} !== window.__old && ${CAR}.ready && ${CAR}.data.stage && ${CAR}.data.stage.moment === "${m}"`, "a train with: " + m, 60000)) return false;
        await g(`(() => { const r = ctx.qtrain.debug.CAR.rt; r.data.up = false; r.luluPose = { sit: true }; return true; })()`); return t.until(`${CAR}.data.stage.T > ${m === "purse" ? 5.6 : 3.4}`, m, 30000);
      }, act = () => g(`(ctx.qtrain.debug.CAR.rt.hots.find(h => h.id === "moment").action(), true)`);
      const c0 = await C();
      if (!await ride("paper")) return; await snap("paper"); await act(); if (!await q.answer(/market/)) return; await t.frames(20); await snap("market"); await t.until(`!${CAR}.data.stage.busy`, "read", 20000);
      if (!await ride("seat")) return; await snap("lady"); await act(); await t.frames(60); await snap("seat"); t.check("the lady has her seat, Lulu stands", await g(`(() => { const r = ctx.qtrain.debug.CAR.rt; return r.data.up === true && r.byId.lady.pose.sit === true; })()`));
      if (!await ride("purse")) return; await snap("purse"); const c1 = await C(); await act(); await t.frames(12); t.check("a hand held off costs nothing", await C() === c1);
      if (!await ride("purse")) return; await t.until(`${CAR}.data.stage.T > 13`, "she let it", 30000); const c2 = await C(); t.check("not held off: a few coins, never many", c2 < c1 && c1 - c2 <= 20, `${c1} → ${c2}`);
      if (!await ride("bag")) return; await snap("bag"); await act(); if (!await q.answer(/Peek/)) return; if (!await q.answer(/booth/)) return; await t.frames(10); t.check("she has the bag", !!(await S()).bag, JSON.stringify((await S()).bag));
      if (!await ride("owner")) return; await snap("owner"); await act(); if (!await q.answer(/What bag/)) return; await t.frames(30); t.check("kept, for now", (await S()).bag.rides === -3);
      if (!await ride("owner")) return; await act(); if (!await q.answer(/Give it back/)) return; await t.frames(30); t.check("given back", (await S()).bag === null);
      t.check("none of it paid anything", await C() <= c0, `${c0} → ${await C()}`);
    } else {
      await g(`(ctx.subway.debug.things.all = true, ctx.subway.debug.S3.bag = { id: "socks", rides: 0 }, ctx.subway.debug.station.DBG.cop = null, true)`);
      if (!await q.far("manhattan")) return; const c0 = await C(); await g(`(ctx.subway.far.enter("manhattan"), true)`); if (!await q.hall()) return;
      await g(`(ctx.subway.debug.station.booth(ctx.subway.debug.station.HERE.rt), true)`); if (!await q.answer(/Hand in/)) return; await q.talkOn(`!document.querySelector("#dialog.open")`); t.check("the bag is handed in: thanks, no coins", (await S()).bag === null && await C() === c0, `${c0} → ${await C()}`);
      await g(`(ctx.subway.debug.station.HERE.rt.data.in = true, ctx.subway.debug.station.up(ctx.subway.debug.station.HERE.rt, 0), true)`); if (!await q.track()) return t.check("platform", false, await q.err());
      const R = `ctx.subway.debug.TRACK.rt`, at = (x, z, h) => g(`(() => { const o = ${R}.lulu.obj; o.position.set(${x}, 0, ${z}); o.rotation.y = ${h}; ctx.cam.free.yaw = ${h}; return true; })()`), hot = id => g(`(${R}.hots.find(h => h.id === "${id}").action(), true)`);
      await q.farTrain("manhattan", -1, 12); await at(2.4, 17.6, 0.7); await t.frames(30); await snap("busker"); await hot("music"); if (!await q.answer(/Dance/)) return; await t.frames(20); t.check("she dances", await g(`!!(${R}.luluPose && ${R}.luluPose.dance)`));
      await at(2.5, 12.6, -0.3); await t.frames(30); await snap("stick"); await hot("stick"); if (!await q.answer(/hold the stick/)) return;
      await at(3.0, -9.0, 1.9); await t.frames(30); await snap("chips"); const c1 = await C(); await g(`(ctx.subway.debug.S3.chips = 0, true)`); let stuck = 0, got = 0; for (let i = 0; i < 6; i++) { await hot("chips"); await t.frames(36); if (await g(`!!${R}.data.stuck`)) { stuck++; await hot("chips"); await t.frames(10); } else got++; }
      t.check("chips: a coin each time, sometimes a kick", await C() === c1 - 6 && stuck > 0 && got > 0, JSON.stringify([c1, await C(), stuck, got]));
      await at(3.35, -21.4, Math.PI); await t.frames(30); await snap("door"); for (let i = 0; i < 3; i++) { await hot("little"); await t.frames(i < 2 ? 40 : 4); }
      const old = `__lulu3d.ctx.subway.debug.old.rt`; if (!await t.until(`${old} && ${old}.ready && __lulu3d.state === "interior"`, "three knocks: the first station", 60000)) return t.check("old", false, await q.err());
      await t.frames(50); await snap("old-dim"); await g(`(${old.replace("__lulu3d.", "")}.hots.find(h => h.id === "switch").action(), true)`); await t.frames(60); await snap("old"); t.check("found, and remembered", (await S()).old === 1 && (await S()).oldLamps === 1);
      await g(`(ctx.subway.debug.old.rt.hots.find(h => h.id === "car").action(), true)`); await t.frames(40); await snap("old-car"); t.check("sitting in the old car", await g(`ctx.subway.debug.old.rt.lulu.obj.position.x < -3.4`));
      await g(`(ctx.subway.debug.old.rt.leave(), true)`); if (!await q.track("back on the platform")) return; t.check("out of the little door", await g(`${R}.lulu.obj.position.z < -20`));
      await q.farTrain("manhattan", -1); await t.frames(16); await hot("on"); if (!await q.car2()) return t.check("home", false, await g(`ctx.qtrain.debug.Q.err`)); t.check("…and the train home as ever", true);
    }
    t.check("nothing threw", !(await q.err()) && !(await g(`ctx.qtrain.debug.Q.err`)), await q.err());
  },
});
module.exports = make(false); module.exports.make = make;
