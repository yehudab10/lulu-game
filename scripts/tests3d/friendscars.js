// 🚗 HER PARKED CARS WHILE FRIENDS ARE THERE (ci/bugs-together, 2026-12-25). She left her second car on a street in Midwood. She opens a group and a friend
// joins: the car still stands there (it vanished off the street the moment a group was open), she can get in and drive it, the friend sees her in it, and
// when the group is over every car is still in one place only.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 29000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together,friends,cars,interiors,places,heist,careers,finance&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
module.exports = {
  name: "friendscars", fast: "real", viewport: VP, query: Q, save2d: { totalCoins: 50, ownedSkins: ["pink", "purple"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); let B = null;
    try {
      const A = hostPage(t), D = "ctx.cars.debug", prop = k => `(p => !!p && ctx.traffic.cars.includes(p.c))(${D}.S.props["${k}"])`;
      await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await A.until(`["playing", "footRun"].includes(ctx.state)`, "her run"); await A.game(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), ctx.town.load("midwood"), 1)`);
      await A.until(`ctx.town.loaded("midwood")`, "Midwood", 90000); await A.game(`ctx.town.warp({ town: "midwood", exitS: ctx.town.exitOf("midwood"), quiet: true })`); await A.until(`ctx.town.active && ctx.town.id === "midwood"`, "in Midwood", 20000);
      const at = await A.game(`(() => { ${D}.S.migrated || ${D}.migrate(); const c = ctx.car.pos, k = ctx.town.curbSpot({ near: { x: c.x, z: c.z }, minD: 8, maxD: 60, len: 6, still: true }) || { x: c.x + 9, z: c.z, h: ctx.car.h }; ctx.cars.leaveAt("purple", { kind: "left", legal: true, x: k.x, z: k.z, h: k.h }); return [k.x, k.z]; })()`);
      t.check("alone: the car she left stands on its street", await A.until(prop("purple"), "purple", 15000));
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "the group", 60000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`);
      B = await guestPage(t, "B", { totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Babka Baron" }, `${Q}&party=${code}&with=${ua}`, VP, LOW); await B.until(`ctx.party.connected && ["playing", "footRun"].includes(ctx.state) && !ctx.party.joining`, "in the group", 120000); await sleep(1500);
      t.check("a friend is here: it still stands there", await A.until(prop("purple"), "purple with a friend", 15000), JSON.stringify(await A.game(`[ctx.cars.live, ctx.cars.where("purple")]`)));
      await A.until(`(ctx.state === "playing" && ctx.foot.start("parked"), ctx.foot.active && ctx.foot.phase === "walk")`, "on foot", 30000); await A.game(`(() => { const F = ctx.foot.debug.F; F.pos.set(${at[0]} + 1.6, 0, ${at[1]} + 1.6); F.lulu.obj.position.copy(F.pos); return 1; })()`); await sleep(700);
      t.check("she gets in and drives it", await A.game(`${D}.S.props.purple ? ctx.cars.getIn("purple") : false`) && await A.until(`ctx.state === "playing" && ctx.car && ctx.cars.where("purple").kind === "with"`, "in the purple one", 30000));
      t.check("the one she came in stays where she left it", await A.until(`ctx.cars.where("pink").kind === "left" && ${prop("pink")}`, "pink", 15000), JSON.stringify(await A.game(`ctx.cars.where("pink")`)));
      t.check("her friend sees her in the purple one", await B.until(`(p => !!p && p.sk === "purple")(ctx.party.players.find(q => q.uid === "${ua}"))`, "purple on B's screen", 20000), JSON.stringify(await B.game(`ctx.party.players.find(q => q.uid === "${ua}")`)));
      // (the same mistake elsewhere: the investment desk was gone from the bank with a friend in the group)
      await A.game(`(ctx.interiors.bank.enter({ exit: () => L3.setState("playing") }), 1)`); await A.until(`ctx.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "in the bank", 40000);
      t.check("with a friend in the group the investment desk is where it always is", await A.until(`window.__interiors.room.hots.some(h => h.id === "finDesk")`, "the desk", 8000)); await A.game(`(window.__interiors.room.leave(), 1)`); await A.until(`["playing", "footRun"].includes(ctx.state)`, "out again", 20000);
      await A.game(`(ctx.group.leave(), 1)`); await A.until(`!ctx.party.active`, "alone again", 20000); await sleep(1500);
      t.check("alone again: each car is in one place", await A.game(`ctx.cars.where("purple").kind === "with" && ctx.cars.where("pink").kind === "left" && ${prop("pink")} && !${prop("purple")}`), JSON.stringify(await A.game(`ctx.cars.list()`)));
    } catch (e) { t.check("friendscars threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } relay.kill(); }
  },
};
