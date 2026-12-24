// 🚓🌐 A chase beside a STRANGER (ci/chases): two real pages on the LOCAL relay that never exchanged a code. What stands / flies round her in a chase — the cruiser
// waiting up the road, the roadblock's cruisers, the helicopter — is on the stranger's screen where it really is (ctx.mp.showMine: law_post, streets_rbcop, law_heli).
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 21000 + (process.pid % 20000), Q = `&enable=multiplayer,party,openworld,foot,town,atmos,law,streets&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, D = `ctx.law._dbg`;
module.exports = {
  name: "chasesstrangers", fast: "real", viewport: { width: 640, height: 360 }, query: Q, save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(6 * 60000); let B = null;
    try {
      const A = hostPage(t); B = await guestPage(t, "stranger", { totalCoins: 100, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, Q);
      await B.until(`L3 && L3.state === "title"`, "boots", 120000);
      for (const [p, d] of [[A, 1.75], [B, 9]]) {
        await p.game(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await p.until(`ctx.state === "playing"`, "drives", 60000);
        await p.L(`import("./js/core/ctx.js").then(m => { const ctx = m.ctx; ctx.traffic.config.enabled = false; ctx.traffic.clear(); ctx.law.hold(${p === A ? 0 : 9999}); const q = ctx.world.road.point(5200, ${d}, {}); m.hook("update", () => { ctx.car.place(q.x, q.z, q.h); ctx.car.s = 5200; ctx.car.vx = ctx.car.vz = 0; const L = ctx.law._dbg.L; if (L.chase) { L.chase.bust = L.chase.evade = 0; L.chase.k9T = L.chase.mslT = 99; } }); return true; })`);
      }
      await A.until(`ctx.mp.online || ctx.mp.connected || ctx.mp._debug.connected`, "she's online", 60000); await B.until(`Object.values(ctx.mp._debug.peers || {}).length > 0`, "the stranger sees somebody", 60000);
      const see = () => B.game(`ctx.mp.encDebug()`), at = (l, k, p, r) => l.some(o => o.kind === k && Math.hypot(o.x - p.x, o.z - p.z) < r);
      await A.game(`(${D}.L.grace = 0, ctx.law.startChase("SPEEDING", { heat: 2 }), import("./js/features/law/tactics.js").then(m => { m.TEAM.ahead = [60, 62]; m.post("k9"); }), true)`);
      await A.until(`${D}.L.units.some(u => u.post)`, "the waiting cruiser", 10000); await B.until(`ctx.mp.encDebug().some(o => o.kind === "law_post")`, "the stranger sees the waiting cruiser", 30000); await B.frames(40);
      const p = await A.game(`(() => { const c = ${D}.L.units.find(u => u.post).car; return { x: c.x, z: c.z }; })()`), l = await see(); t.check("a stranger sees the cruiser waiting up the road where it stands", at(l, "law_post", p, 2), JSON.stringify([p, l]));
      await A.game(`(${D}.L.units.forEach(u => { if (u.post) { u.siren = false; u.car.keep = false; } }), import("./js/features/streets/heat.js").then(m => m.spawnRoadblock(70, { spikes: false })), true)`);
      await A.until(`ctx.traffic.cars.some(c => c.data && c.data.streetsBlock)`, "the roadblock", 20000); await B.until(`ctx.mp.encDebug().filter(o => o.kind === "streets_rbcop").length >= 2`, "the stranger sees the roadblock's cruisers", 30000); await B.frames(40);
      const b = await A.game(`ctx.traffic.cars.filter(c => c.data && c.data.streetsBlock).map(c => ({ x: c.x, z: c.z }))`), m = await see(), n = b.filter(q => at(m, "streets_rbcop", q, 2)).length; t.check(`…and the roadblock's cruisers (${n} of ${b.length})`, n >= 2, JSON.stringify([b, m]));
      await A.game(`(${D}.ensureChopper(), true)`); await A.until(`!!${D}.L.chopper && ${D}.L.chopper.t > 5`, "the helicopter over her", 40000); await B.until(`ctx.mp.encDebug().some(o => o.kind === "law_heli")`, "the stranger sees the helicopter", 30000); await B.frames(40);
      const c = await A.game(`({ x: ${D}.L.chopper.x, z: ${D}.L.chopper.z })`), h = await see();
      t.check("…and the helicopter, over the same spot, in the air", at(h.filter(o => o.y > 15), "law_heli", c, 14), JSON.stringify([c, h])); t.check("none of it touches the stranger", await B.game(`!ctx.law.chasing && ctx.G.hearts >= 3`));
      t.check("stranger: no page errors", B.errors.length === 0, B.errors.slice(0, 3).join(" | ").slice(0, 400));
    } catch (e) { t.check("threw", false, String(e && e.stack || e).slice(0, 500)); } finally { try { if (B) await B.page.close(); } catch (e) { } relay.kill(); }
  } };
