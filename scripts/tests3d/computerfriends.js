// 💻👯 The Latke To Go among friends (roadmap 93 b): two pages in one group on the LOCAL relay. A sits on a bench and opens her laptop: B, beside her, sees it on her lap, with nothing on it
// that is A's; A closes it: gone on B's screen too. One small key on the update that goes out anyway.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 34000 + (process.pid % 20000), Q = `&seasonDate=2026-11-16T12:00&enable=party,foot,town,atmos,openworld,useit,usables,homes,phone,phonestore,apps,computer&phonestore=1&appstier=1&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = {
  name: "computerfriends", fast: "real", viewport: { width: 640, height: 360 }, query: Q, save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(6 * 60000); let B = null;
    try {
      const A = hostPage(t); A.label = "A"; await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000); await A.game(`(ctx.party.hostRoam(), true)`);
      if (!await A.until(`ctx.party.activity && ctx.party.activity.k === "roam"`, "A: a group", 120000)) return; const code = await A.game(`ctx.party.code`), ua = await A.game(`ctx.party.uid`);
      B = await guestPage(t, "B", { totalCoins: 700, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${Q}&party=${code}&with=${ua}`, { width: 640, height: 360 }); if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state)`, "B joins", 180000)) return;
      // (whoever opens a friend's link is set down beside her, as soon as it's known where she is. B was sent to Midwood before that had happened, and the landing took her out of it again)
      if (!await B.until(`ctx.openworld.debug.goWhy === "ok"`, "B has been set down beside A", 60000)) return; await B.frames(60);
      const go = async (P, off) => {
        await P.game(`(ctx.traffic.config.enabled = false, ctx.town.load("midwood"), true)`); await P.until(`ctx.town.loaded("midwood")`, "Midwood", 120000); await P.game(`(ctx.town.active && ctx.town.id === "midwood" || ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }), true)`); await P.until(`ctx.town.active && ctx.town.debug.S.T && ctx.town.debug.S.T.benches`, "in Midwood", 60000);
        await P.game(`(ctx.state !== "footRun" && ctx.foot.start("parked", { noIntro: true }), true)`); await P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot", 60000);
        return P.game(`(() => { const sp = ctx.town.spot("bank"), F = ctx.foot.debug.F, l = ctx.useit.debug.seatsNear(sp.x, sp.z, 1e6).slice().sort((a, b) => Math.hypot(a.x - sp.x, a.z - sp.z) - Math.hypot(b.x - sp.x, b.z - sp.z)), b = l[0]; if (!b) return false; const fx = Math.sin(b.rot), fz = Math.cos(b.rot), x = b.x + fx * ${off}, z = b.z + fz * ${off}; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(-fx, -fz); return true; })()`);
      };
      t.check("both by the same bench", (await Promise.all([go(A, 2.1), go(B, 4.2)])).every(Boolean)); await B.until(`(rc => rc && rc.shown && rc.foot && rc.walker)(ctx.party.remoteCar("${ua}"))`, "B sees A", 60000);
      t.check("A buys one", await A.game(`ctx.computer.buy("togo").ok`)); await A.frames(6);
      // (standing there she turns to whoever comes by, her friend too, and a bench behind her isn't offered: she turns to it and sits at once, like a player would)
      for (let i = 0; i < 4 && !await A.game(`!!ctx.useit.sitting`); i++) { await A.game(`(() => { const P = ctx.foot.pos, b = ctx.useit.debug.seatsNear(P.x, P.z, 8)[0], F = ctx.foot.debug.F; F.lulu.obj.rotation.y = Math.atan2(b.x - P.x, b.z - P.z); return true; })()`); await A.frames(1); await t.key("e"); await A.frames(20); }
      if (!await A.until(`!!ctx.useit.sitting`, "A sits", 15000)) return; await A.frames(30);
      const LAPB = `!!ctx.party.remoteCar("${ua}").walker.obj.getObjectByName("LapLaptop")`; t.check("nothing on her lap yet", !await B.game(LAPB)); t.check("she opens it", await A.game(`ctx.computer.debug.openBag()`)); t.check("B sees it on her lap", !!await B.until(LAPB, "the laptop on A's lap", 20000));
      t.check("…and it is the one she has: only its name travels", await B.game(`ctx.party.peer("${ua}").x.hi[1]`) === "lapo_togo", JSON.stringify(await B.game(`ctx.party.peer("${ua}").x`)).slice(0, 300));
      await A.game(`ctx.computer.close()`); t.check("closed: gone on B's screen", !!await B.until("!" + LAPB.slice(2), "gone", 20000));
    } finally { relay.kill(); if (B && B.page) await B.page.close().catch(() => { }); }
  },
};
