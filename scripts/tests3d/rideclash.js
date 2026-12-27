// 🚗 TWO PRESS "RIDE" IN THE SAME MOMENT (ci/bugs-together, 2026-12-25). Three pages on the LOCAL relay, one group:
//   B and C get into A's one seat at once → every screen agrees on ONE of them, the other is on her feet beside it
//   A and B get into each other's car at once → one drives, one rides (it was: no car at all, on anybody's screen)
//   whoever sits there has HER hair on the driver's screen, and a new colour shows on the next look
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 28000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } };
const save = (n, x) => Object.assign({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }, x);
const WHEEL = `(() => { if (ctx.foot.active) { const p = ctx.foot.pos; ctx.foot.drive({ own: true, x: p.x, z: p.z, h: ctx.foot.facing || 0 }); } return 1; })()`;
const drawn = u => `!!(ctx.party.remoteCar(${JSON.stringify(u)}) || {}).shown`;
module.exports = {
  name: "rideclash", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const pages = [];
    try {
      const A = hostPage(t); await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await A.until(`["playing", "footRun"].includes(ctx.state)`, "her run");
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "the group", 60000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`), link = `${Q}&party=${code}&with=${ua}`;
      const [B, C] = await Promise.all([guestPage(t, "B", save("Babka Baron", { luluHair: "#00C853" }), link, VP, LOW), guestPage(t, "C", save("Latke Legend"), link, VP, LOW)]); pages.push(B, C); const all = [A, B, C];
      await Promise.all([B, C].map(P => P.until(`ctx.party.connected && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state) && !ctx.party.joining`, "in the group", 120000)));
      const wheel = () => Promise.all(all.map(async P => { await P.until(`ctx.state === "playing" || (ctx.state === "footRun" && ctx.foot.phase === "walk")`, "up and about", 30000); await P.game(WHEEL); await P.until(`ctx.state === "playing"`, "at the wheel", 30000); }));
      await Promise.all(all.map(P => P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), 1)`))); await wheel(); const [ub, uc] = await Promise.all([B, C].map(P => P.game(`ctx.party.uid`)));
      await Promise.all([[A, ub], [B, ua], [C, ua], [B, uc]].map(([P, u]) => P.until(drawn(u), "sees the others", 40000)));
      const riding = () => Promise.all(all.map(P => P.game(`ctx.openworld.riding`))), out = async () => { await Promise.all(all.map(P => P.game(`(ctx.openworld.riding && ctx.openworld.hopOut({ moving: false }), 1)`))); await sleep(600); await wheel(); await sleep(800); };
      const one = async fn => { for (let i = 0; i < 60; i++) { const r = await riding(); if (fn(r)) return r; await sleep(150); } return null; };

      const yes = await Promise.all([B, C].map(P => P.game(`ctx.openworld.ride("${ua}")`))); t.check("both were let in (neither had heard of the other)", yes.every(x => x === ""), JSON.stringify(yes));
      const r1 = await one(r => !r[0] && (r[1] === ua) !== (r[2] === ua)); t.check("one seat: one of the two is in it", !!r1, JSON.stringify(r1 || await riding()));
      const loser = r1 && r1[1] ? [C, uc] : [B, ub]; t.check("the other one is there on the driver's screen, beside the car", await A.until(drawn(loser[1]), "drawn again", 20000)); await sleep(1200); t.check("…and it stays that way", JSON.stringify(await riding()) === JSON.stringify(r1)); await out();

      await Promise.all([A.game(`ctx.openworld.ride("${ub}")`), B.game(`ctx.openworld.ride("${ua}")`)]); const r2 = await one(r => !!r[0] !== !!r[1]);
      t.check("into each other's car: one drives, one rides", !!r2, JSON.stringify(r2 || await riding())); if (r2) t.check("…and C sees the car they're in", await C.until(drawn(r2[0] ? ub : ua), "the car", 20000)); await out();

      await B.game(`ctx.openworld.ride("${ua}")`); const HAIR = `(() => { let h = ""; ctx.car.anchors.passenger.traverse(m => { if (m.isMesh) for (const q of [].concat(m.material)) if (q.name === "Hair") h = q.color.getHexString(); }); return h; })()`;
      t.check("the passenger has her own hair", await A.until(`${HAIR} === "00c853"`, "green", 20000), await A.game(HAIR));
      await B.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.luluHair = "#2962FF"; }); return 1; })`); t.check("…also when she has dyed it", await A.until(`${HAIR} === "2962ff"`, "blue", 20000), await A.game(HAIR));
      // 🚀 in A's car she asks the phone for C, who is walking: she's out of the car, on her feet by C, and everybody sees her
      await sleep(300); await C.until(`(ctx.state === "playing" && !ctx.openworld.riding && ctx.foot.start("parked"), ctx.foot.active && ctx.foot.phase === "walk")`, "C walks", 30000); await B.until(`Array.isArray(((ctx.party.peer("${uc}") || {}).x || {}).f)`, "B heard it", 20000);
      t.check("no ride with somebody who's walking", /on foot/.test(await A.game(`ctx.openworld.ride("${uc}")`)) && !await A.game(`ctx.openworld.riding`));
      const was = await B.game(`ctx.openworld.riding`); await B.game(`ctx.openworld.warpTo("${ua}")`); t.check("in A's car, \"catch up with A\" leaves her sitting there", was === ua && await B.game(`ctx.openworld.riding`) === ua);
      await C.game(`(ctx.foot.debug.F.pos.x += 0, ctx.foot.debug.F.pos.z -= 40, 1)`); await B.until(`Math.hypot(ctx.party.remoteCar("${uc}").x - ctx.car.pos.x, ctx.party.remoteCar("${uc}").z - ctx.car.pos.z) > 20`, "C is a way off", 20000);          // (she stood beside the car: whoever only got out was "beside C" too)
      await B.game(`ctx.openworld.warpTo("${uc}")`); const by = await B.until(`!ctx.openworld.riding && ctx.foot.active && ctx.foot.phase === "walk" && Math.hypot(ctx.foot.pos.x - ctx.party.remoteCar("${uc}").x, ctx.foot.pos.z - ctx.party.remoteCar("${uc}").z) < 12`, "beside C", 20000);
      t.check("a passenger who catches up with another friend is out of the car and beside her", by, JSON.stringify(await B.game(`[ctx.openworld.riding, ctx.state, ctx.foot.phase]`))); t.check("…and both see her there, on her feet", (await Promise.all([A, C].map(P => P.until(`(q => !!q && q.shown && !!q.foot)(ctx.party.remoteCar("${ub}"))`, "B on foot", 20000)))).every(Boolean));
      // 🏙️ the driver leaves a town another way than over its line (she caught up with somebody, a game took her along): her passenger comes after her
      await wheel(); await Promise.all([A, B].map(async P => { await P.L(`__lulu3d.ctx.town.load("midwood").then(() => 1)`); await P.game(`(ctx.openworld.riding && ctx.openworld.hopOut({ moving: false }), ctx.foot.active && ctx.foot.end("test"), ctx.town.active || ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood", 1000), speed: 0 }), L3.setState("playing"), 1)`); }));
      await B.until(`!!ctx.party.remoteCar("${ua}") && ctx.town.active`, "both in town", 30000); await sleep(2500); for (let k = 0; k < 12 && !await B.game(`ctx.openworld.riding`); k++) { await B.game(`ctx.openworld.ride("${ua}")`); await sleep(500); }
      const inTown = await B.game(`[ctx.openworld.riding, ctx.town.active]`); await sleep(1000); await A.game(`(ctx.town.leave("highway"), 1)`);
      t.check("the driver is out on the highway: her passenger is with her, not alone in the town", await B.until(`!ctx.town.active && ctx.openworld.riding === "${ua}" && ctx.party.remoteCar("${ua}").shown && Math.hypot(ctx.car.pos.x - ctx.party.remoteCar("${ua}").x, ctx.car.pos.z - ctx.party.remoteCar("${ua}").z) < 6`, "along", 45000), JSON.stringify([inTown, await B.game(`[ctx.openworld.riding, ctx.town.active, ctx.state]`)]));
    } catch (e) { t.check("rideclash threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const P of pages) { t.check(`${P.label}: no page errors`, !P.errors.length, P.errors.slice(0, 2).join(" | ").slice(0, 400)); await P.page.close().catch(() => 0); } relay.kill(); }
  },
};
