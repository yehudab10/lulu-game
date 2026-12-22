// 🤝 RUCKUS step 5: a fight between friends, only because both said yes, this once. Two pages in one group on the LOCAL relay. Off by default; an ask to somebody
// who has it off never shows; no yes, no fight; a blow is decided on the target's own device (a forged one does nothing); no heart, coin or thing is lost;
// one press ends it; three falls and it's over.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 33000 + (process.pid % 20000), Q = `&ruckus=1&seasonDate=2026-11-16T12:00&enable=party,foot,town,atmos,openworld,homes,seasons,houseitems,crime,moves,roll,react,ruckus&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const Y = `ctx.ruckus.debug.pals`, D = `ctx.ruckus.debug`;
module.exports = {
  name: "ruckuspals", fast: "real", viewport: { width: 640, height: 360 }, query: Q,
  save2d: { totalCoins: 900, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(6 * 60000); let B = null;
    try {
      const A = hostPage(t); A.label = "A"; await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000); await A.game(`(ctx.party.hostRoam(), true)`);
      if (!await A.until(`ctx.party.activity && ctx.party.activity.k === "roam"`, "A: a group", 120000)) return; const code = await A.game(`ctx.party.code`), ua = await A.game(`ctx.party.uid`);
      B = await guestPage(t, "B", { totalCoins: 700, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${Q}&party=${code}&with=${ua}`, { width: 640, height: 360 });
      if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state)`, "B joins", 180000)) return; const ub = await B.game(`ctx.party.uid`);
      const go = async (P, dx) => {
        await P.game(`(ctx.traffic.config.enabled = false, ctx.law.hold(99999), ctx.town.load("midwood"), true)`); await P.until(`ctx.town.loaded("midwood")`, "Midwood", 120000);
        await P.game(`(ctx.town.active && ctx.town.id === "midwood" || ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }), true)`); await P.until(`ctx.town.active && ctx.town.id === "midwood" && !ctx.town.transitioning`, "in Midwood", 60000);
        await P.game(`(ctx.state !== "footRun" && ctx.foot.start("parked", { noIntro: true }), true)`); await P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot", 60000);
        await P.game(`(() => { const sp = ctx.town.spot("bank"), F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 4 + sp.ux * ${dx}, 0.05, sp.z + sp.nz * 4 + sp.uz * ${dx}); F.vel.set(0, 0, 0); ${D}.FORCE.day = false; ${Y}.PL.force.place = ""; ${D}.R.force.place = ""; ctx.G.hearts = 3; window.__ev = []; ${D}.ON.push((e, d) => window.__ev.push(e + ":" + (d.what || "") + ":" + (d.how || ""))); return true; })()`);
      };
      await Promise.all([go(A, 0), go(B, 1.4)]); const sees = (P, u) => P.until(`!!${Y}.near("${u}") && ${Y}.near("${u}").d < 2.6`, "sees the other beside her", 60000); await Promise.all([sees(A, ub), sees(B, ua)]);
      // (RUCKUS_SHOTS=<dir>: both screens, for looking at)
      const shot = async n => { const d = process.env.RUCKUS_SHOTS; if (!d) return; for (const [k, P] of [["A", A], ["B", B]]) await (P.page || t.page).screenshot({ path: `${d}/${n}-${k}.jpg`, type: "jpeg", quality: 85 }); };
      const st = P => P.game(`({ coins: ctx.G.coins, hearts: ctx.G.hearts, bag: ctx.houseitems.bag.length })`), money = P => P.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), a0 = await money(A), b0 = await money(B);
      t.check("off till she switches it on herself: nothing to press", await A.game(`!${Y}.able() && !${Y}.spot.pos()`) && !await A.game(`${Y}.ask("${ub}")`));
      const forged = `(ctx.party.broadcast("rkh", "${ub}", 7, 1, "pan", 50, 100, 0), true)`; await A.game(forged); await A.frames(50); await B.frames(30); t.check("a blow nobody agreed to does nothing", await B.game(`!${D}.R.tum && !window.__ev.length`));
      await A.game(`(${D}.S.pals = true, true)`); t.check("A wants to: ✋ beside her friend", await A.game(`!!${Y}.spot.pos() && /SQUARE UP/.test(${Y}.spot.label())`)); t.check("…and it is the one on her screen", !!await A.until(`/SQUARE UP/.test(document.body.innerText)`, "SQUARE UP shows", 15000)); await A.game(`(${Y}.spot.act(), true)`); await A.frames(60); await B.frames(40);
      t.check("B has it off: she never hears of it, and A isn't told", await B.game(`!${Y}.PL.inc && !window.__ev.length`) && await A.game(`!${Y}.PL.M`));
      const ask = async () => { await A.game(`(${Y}.PL.out = null, ${Y}.PL.cool.clear(), true)`); await B.game(`(${Y}.PL.cool.clear(), true)`); await A.game(`${Y}.ask("${ub}")`); return B.until(`!!${Y}.PL.inc`, "B is asked", 30000); };
      await B.game(`(${D}.S.pals = true, true)`); t.check("both have it on: B sees the ask", !!await ask()); await B.frames(12); await shot("1ask"); await A.game(`(ctx.party.broadcast("rkh", "${ub}", ${Y}.PL.out.id, 1, "pan", 50, 100, 0), true)`); await A.frames(50); await B.frames(30); t.check("no yes yet: still nothing lands", await B.game(`!${D}.R.tum && !${Y}.PL.M`));
      await B.game(`(${Y}.spot.pos(), ${Y}.spot.act(), true)`); t.check("yes, with one ✋: it's on, on both screens", !!await A.until(`!!${Y}.PL.M`, "A: ding ding", 30000) && await B.game(`!!${Y}.PL.M`));
      t.check("she can aim at her friend and nobody else", await A.game(`(() => { const q = ${D}.aim(); return !!q && q.friend && q.uid === "${ub}"; })()`));
      const face = (P, u) => P.game(`(() => { const f = ${Y}.near("${u}"), F = ctx.foot.debug.F; const h = Math.atan2(f.x - F.pos.x, f.z - F.pos.z); F.pos.x = f.x - Math.sin(h) * 1.3; F.pos.z = f.z - Math.cos(h) * 1.3; F.lulu.obj.rotation.y = h; return true; })()`);
      const swing = async () => { await A.until(`${D}.R.mode === "" && !${D}.R.tum && ctx.foot.phase === "walk"`, "A ready", 20000); await B.until(`!${D}.R.tum && !(ctx.G.invT > 0) && ctx.foot.phase === "walk"`, "B up", 30000); await A.frames(20); await face(A, ub); await A.frames(3); await A.game(`(${D}.R.force.held = true, ${D}.R.pend = true, true)`); await A.until(`${D}.R.mode === "wind" && ${D}.R.P > 0.6`, "A winds up", 20000); await A.game(`(${D}.R.force.held = false, true)`); };
      await swing(); t.check("A's punch: B flies, on her own screen", !!await B.until(`!!${D}.R.tum`, "over she goes", 20000)); await B.frames(5); await shot("2hit"); t.check("…and A hears about it", !!await A.until(`${Y}.PL.M && ${Y}.PL.M.theirs === 1`, "one down", 20000)); await shot("3down");
      const bs = await st(B); t.check("no heart, no coin, nothing out of her bag", bs.hearts === 3 && (await money(B)) === b0, JSON.stringify(bs));
      await B.until(`!${D}.R.tum`, "B is up", 30000); await B.game(`(${Y}.spot.pos(), ${Y}.spot.act(), true)`); t.check("✋ ENOUGH: over for both, at once", await B.game(`!${Y}.PL.M`) && !!await A.until(`!${Y}.PL.M`, "A too", 20000));
      await A.game(`(ctx.party.broadcast("rkh", "${ub}", 1, 9, "pan", 50, 100, 0), true)`); await A.frames(50); await B.frames(40); t.check("after that, nothing lands", await B.game(`!${D}.R.tum`));
      if (await ask()) { await B.game(`${Y}.yes()`); await A.until(`!!${Y}.PL.M`, "again", 30000); for (let i = 0; i < 3; i++) { await swing(); await B.until(`(${Y}.PL.M ? ${Y}.PL.M.falls : 9) > ${i}`, `fall ${i + 1}`, 25000); } t.check("three falls and it's over by itself", !!await B.until(`!${Y}.PL.M`, "B: over", 30000) && !!await A.until(`!${Y}.PL.M`, "A: over", 30000)); }
      t.check("nobody paid, nobody lost a heart, nobody of the street was in it", (await money(A)) === a0 && (await money(B)) === b0 && await A.game(`ctx.G.hearts === 3 && ${D}.ACT.length === 0 && !window.__ev.some(e => /^hit/.test(e))`) && await B.game(`ctx.G.hearts === 3 && ${D}.ACT.length === 0`));
    } finally { if (B) { t.check("B: no page errors", B.errors.length === 0, B.errors.slice(0, 2).join(" | ").slice(0, 400)); try { await B.page.close(); } catch (e) { /* gone */ } } relay.kill(); }
  },
};
