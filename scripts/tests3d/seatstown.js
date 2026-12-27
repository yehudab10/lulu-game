// 💺 A FULL CAR GOES INTO TOWN (ci/seats). Three pages on the LOCAL relay, A at the wheel of a STOLEN minivan with B and C in it:
//   she takes the exit → both are still in her car, each in the same place as before, on every screen
//   C's phone loads the game again in the middle of the ride → her place is free, B didn't move, and she can get in again
//   they get out in the street → each on her own feet at a clear spot, their cars not in one another nor in the minivan
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 26000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together,streets,unstuck&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 420, height: 260 }, S3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }), J = JSON.stringify;
module.exports = {
  name: "seatstown", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: S3,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(4 * 60000); const pages = [];
    try {
      const A = hostPage(t); await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await A.until(`["playing", "footRun"].includes(ctx.state)`, "her run");
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "the group", 60000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`), link = `${Q}&party=${code}&with=${ua}`;
      for (const [l, n] of [["B", "Babka Baron"], ["C", "Latke Legend"]]) pages.push(await guestPage(t, l, save(n), link, VP, S3));
      const [B, C] = pages, all = [A, B, C], G = [B, C], IN = `ctx.party.connected && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state) && !ctx.party.joining`;
      const calm = P => P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.invT = 9999, ctx.traffic.config.enabled = false, 1)`);
      const wheel = P => P.until(`(ctx.state === "playing" || (ctx.state === "footRun" && ctx.foot.phase === "walk" && (() => { const p = ctx.foot.pos; ctx.foot.drive({ own: true, x: p.x, z: p.z, h: ctx.foot.facing || 0 }); return true; })())) && ctx.state === "playing"`, "at the wheel", 40000);
      await Promise.all(G.map(P => P.until(IN, "in the group", 180000))); await Promise.all(all.map(calm)); await Promise.all(all.map(wheel)); await Promise.all(all.map(P => P.L(`__lulu3d.ctx.town.load("midwood").then(() => 1)`)));
      await Promise.all(all.map((P, i) => P.game(`(ctx.party._debug.place(${1200 - i * 9}, ${i ? 1.75 : 5.25}, 0), 1)`))); await A.L(`import("./js/models.js").then(m => m.ensureModels(["van"])).then(() => 1)`);
      await A.game(`(ctx.foot.drive({ vtype: "car", key: "van", colors: { Paint: "#42A5F5" }, x: ctx.car.pos.x, z: ctx.car.pos.z, h: ctx.car.h, how: "hail" }), 1)`);
      await Promise.all(G.map(P => P.until(`((ctx.party.peer(${J(ua)}).x || {}).v || [])[0] === "van" && ctx.party.remoteCar(${J(ua)}).shown`, "sees the minivan", 60000))); await sleep(500);
      const seat = P => P.game(`ctx.openworld.seats(${J(ua)}).riders`), seats = async n => { for (let i = 0; i < 80; i++) { const S = await Promise.all(all.map(seat)); if (S.every(s => J(s) === J(S[0]) && s.length === n)) return S[0]; await sleep(200); } return null; };
      await Promise.all(G.map(P => P.game(`ctx.openworld.ride(${J(ua)})`))); const r1 = await seats(2); if (!t.check("both are in the stolen minivan", !!r1, J(r1))) return;

      await A.game(`(ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood", 1000), speed: 0 }), 1)`);
      const along = await Promise.all(G.map(P => P.until(`ctx.town.active && ctx.openworld.riding === ${J(ua)} && (rc => rc && rc.shown && Math.hypot(ctx.car.pos.x - rc.x, ctx.car.pos.z - rc.z) < 5)(ctx.party.remoteCar(${J(ua)}))`, "along into town", 60000)));
      t.check("she takes the exit: both are in town with her, in the same places", along.every(Boolean) && J(await seats(2)) === J(r1), J([r1, await seat(A)]));

      const uc = await C.game(`ctx.party.uid`); await C.page.reload(); C.errors.length = 0;
      const left = await A.until(`!ctx.openworld.seats(${J(ua)}).riders.includes(${J(uc)}) || !(ctx.party.peer(${J(uc)}) || { x: {} }).x`, "her place", 60000), r2 = await seat(A), ub = await B.game(`ctx.party.uid`);
      t.check("C's game loads again: B sits where she sat", left && r2.includes(ub) && await B.game(`ctx.openworld.riding`) === ua, J([r1, r2]));
      const back = await C.until(`window.__lulu3d && __lulu3d.state === "title"`, "C: the title", 90000) || true; if (!await C.game(`!!(ctx.party.active && ctx.party.connected)`)) await C.game(`(document.querySelector("#play") && document.querySelector("#play").click(), 1)`);
      const again = back && await C.until(IN, "C: in the group again", 120000);
      if (again) { await calm(C); await wheel(C); for (let k = 0; k < 20 && await C.game(`ctx.openworld.riding`) !== ua; k++) { await C.game(`ctx.openworld.ride(${J(ua)})`); await sleep(700); } }
      const r3 = again && await seats(2); t.check("…and she gets in again, B still hasn't moved", !!r3 && r3.indexOf(ub) === r1.indexOf(ub), J([r1, r3]));

      await sleep(1000); await Promise.all(G.map(P => P.game(`(ctx.openworld.hopOut({ moving: false }), 1)`))); const out = await Promise.all(G.map(P => P.until(`!ctx.openworld.riding && ctx.foot.active && ctx.foot.phase === "walk" && !!ctx.foot.parkedCar`, "on her feet", 60000)));
      const at = out.every(Boolean) ? await Promise.all(G.map(P => P.game(`({ f: [ctx.foot.pos.x, ctx.foot.pos.z], c: [ctx.foot.parkedCar.x, ctx.foot.parkedCar.z], bad: ctx.unstuck.normal(ctx.foot.pos.x, ctx.foot.pos.z, "foot", { ignore: null }) })`))) : null, a = await A.game(`[ctx.car.pos.x, ctx.car.pos.z]`), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      t.check("both get out in the street: near the minivan, not on one spot, in nothing solid", !!at && far(at[0].f, at[1].f) > 0.35 && at.every(o => far(o.f, a) < 4.5 && !(o.bad && /solid|block|collider|water/.test(o.bad))), J([a, at]));
      t.check("…three cars, none in another", !!at && Math.min(far(at[0].c, at[1].c), far(at[0].c, a), far(at[1].c, a)) > 2, J([a, at]));
    } catch (e) { t.check("seatstown threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const P of pages) { const E = P.errors.filter(x => !/navigated on its own/.test(x)); t.check(`${P.label}: no page errors`, !E.length, E.slice(0, 2).join(" | ").slice(0, 400)); await P.page.close().catch(() => 0); } relay.kill(); }
  },
};
