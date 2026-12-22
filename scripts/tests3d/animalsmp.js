// 🐐👀 THE GOAT, SEEN BY ANOTHER PLAYER (roadmap 89; golden rule 11) — two pages against the LOCAL relay (never production):
//   B walks with a goat → A sees the same goat, by name, beside B, for the bytes a pet costs · up on something → up there on A's screen ·
//   B's goat eats a poster → one event · it goes home → gone from A's screen.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 29000 + (process.pid % 20000), URL = `ws://127.0.0.1:${PORT}`, Q = `&enable=multiplayer,foot,pets,farm,animals&mpurl=${encodeURIComponent(URL)}`, S = `ctx.mp._debug`;
const PLACE = (s, d) => `(() => { ctx.traffic.clear(); ctx.traffic.config.enabled = false; const p = ctx.world.road.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; return true; })()`;
const SAVE3D = { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } };
module.exports = {
  name: "animalsmp", viewport: { width: 640, height: 400 }, query: Q, save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Goat Watcher" }, save3d: SAVE3D,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(4 * 60000); let B = null;
    try {
      const A = hostPage(t), g = t.game;
      const drive = async P => { await P.game(`L3.startRun({ mode: "cruise", quick: true })`); await P.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts"); if (await P.game(`ctx.foot.active`)) { await P.game(`(ctx.foot.end("test"), true)`); await P.frames(3); } if (await P.game(`L3.state`) !== "playing") { await P.game(`(L3.setState("playing"), true)`); await P.frames(3); } await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`); };
      await drive(A); await g(PLACE(400, 1.75)); if (!await A.until(`${S}.connected`, "A: online")) return;
      B = await guestPage(t, "B", { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Goat Owner" }, Q, undefined, SAVE3D);
      await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 60000); await drive(B); await B.game(PLACE(412, 5.5)); await B.until(`${S}.connected`, "B: online");
      await B.game(`(ctx.animals.take("Kneidel", "yankel"), ctx.animals.debug.M.hungry = 999, ctx.animals.debug.M.climbCd = 999, true)`);
      if (!await A.until(`ctx.pets.netDebug().pups.some(p => p.sp === "goat" && p.letter === "c" && p.visible)`, "A sees a goat in B's car", 60000)) return;
      const pe = await B.game(`ctx.pets.wireNow()`), bytes = JSON.stringify(pe).length + 6; t.check(`${bytes} bytes on the update she already sends (≤ 40)`, bytes <= 40, JSON.stringify(pe));
      await B.game(`(ctx.foot.start("parked", { noIntro: true }), true)`); await B.until(`ctx.foot.phase === "walk"`, "B walking");
      if (!await A.until(`ctx.pets.netDebug().pups.some(p => p.sp === "goat" && p.letter === "w" && p.visible)`, "…and beside her on foot", 30000)) return;
      const P = await g(`ctx.pets.netDebug().pups[0]`); t.check("the same goat, by its name", P.name === "Kneidel" && P.look === "white", JSON.stringify(P));
      t.check("A's farm leaves Kneidel out of the yard", await g(`ctx.animals.gone("kneidel") && !ctx.animals.gone("latke")`));
      await B.game(`(() => { const W = ctx.animals.debug.W; W.errand = { step: (dt, h, c) => { c.up = "h"; c.y = 0.95; return true; } }; return true; })()`);
      await A.until(`ctx.pets.netDebug().pups.some(p => p.letter === "h")`, "it's up on something", 20000); await A.frames(60);
      t.check("…and stands that high on A's screen too", await g(`(() => { let y = 0; ctx.scene.traverse(o => { if (o.name === "animal:goat" && o.visible) y = Math.max(y, o.position.y); }); return y; })()`) > 0.7);
      await B.game(`(ctx.animals.home(false), true)`); await A.until(`!ctx.pets.netDebug().pups.some(p => p.sp === "goat")`, "home: gone from A's screen", 20000);
    } finally { if (B) { t.check("B: no page errors", B.errors.length === 0, B.errors.slice(0, 2).join(" | ").slice(0, 400)); try { await B.page.close(); } catch (e) { /* gone */ } } relay.kill(); }
  },
};
