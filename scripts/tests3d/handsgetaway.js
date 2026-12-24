// 🚧 A GETAWAY WITH OTHER PEOPLE'S CARS (features/hands/getaway.js): two pages on the LOCAL relay, strangers. A has the cops on her tail and goes past B, who has stopped. B gets one button (the horn),
// only while somebody with cops is near · her hand on it is her yes: 0 messages of its own · on A's screen each cruiser that comes up to B's car stands there a moment, once · B drives off: over ·
// they may want a word with B: her own risk, on her own screen · A gets away: a wave. Nothing is paid.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 23000 + (process.pid % 20000), Q = `&enable=multiplayer,foot,town,atmos,law,hands&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, D = `ctx.law._dbg`, G = `ctx.hands.debug.getaway`;
const SAVE3D = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
module.exports = {
  name: "handsgetaway", fast: "real", viewport: { width: 640, height: 360 }, query: Q, save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: SAVE3D,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); let B = null;
    try {
      const A = hostPage(t); A.label = "A"; B = await guestPage(t, "B", { totalCoins: 100, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, Q, { width: 640, height: 360 }, SAVE3D);
      await B.until(`L3 && L3.state === "title"`, "boots", 120000);
      const drive = async (P, s, d) => { await P.game(`(L3.startRun({ mode: "cruise", quick: true }), 1)`); await P.until(`ctx.state === "playing"`, "drives", 60000);
        await P.L(`import("./js/core/ctx.js").then(m => { const ctx = m.ctx; ctx.traffic.config.enabled = false; ctx.traffic.clear(); ctx.law.hold(${P === A ? 0 : 9999}); window.__s = ${s}; window.__ev = []; for (const k of ["hands:block", "hands:held", "cop:chase"]) m.on(k, e => __ev.push([k, e.on != null ? e.on : e.n != null ? e.n : e.active, e.result || e.why || ""]));
          m.hook("update", () => { if (window.__s == null) return; const q = ctx.world.road.point(window.__s, ${d}, {}); ctx.car.place(q.x, q.z, q.h); ctx.car.s = window.__s; const v = ${P === A ? 24 : 0}; ctx.car.vx = Math.sin(q.h) * v; ctx.car.vz = Math.cos(q.h) * v; if (v) { ctx.car.vF = v; if (${D}.L.chase) ${D}.L.units.forEach(u => { if (u.car && u.car.hit !== true && !(u.heldT > 0) && Math.hypot(u.car.x - q.x, u.car.z - q.z) < 9) { u.car.x -= Math.sin(q.h) * 60; u.car.z -= Math.cos(q.h) * 60; } }); } }, 50); return true; })`); };
      await Promise.all([drive(A, 5200, 1.75), drive(B, 5186, 5)]); await Promise.all([A, B].map(P => P.until(`ctx.mp.connected && Object.values(ctx.mp._debug.peers).some(p => p.onScreen)`, "sees the other", 60000)));
      t.check("nobody is chased: no button", await B.game(`!${G}.can()`)); await A.game(`(${D}.L.grace = 0, ctx.law.startChase("SPEEDING", { heat: 2 }), 1)`); await A.until(`ctx.law.chasing`, "cops on her tail", 20000);
      if (!await B.until(`${G}.can()`, "B, standing still beside it, may block", 40000)) return; const sent = await B.game(`ctx.hands.debug.N.sent`); await B.game(`(Math.random = () => 0.01, 1)`); await B.L(`import("./js/core/ctx.js").then(m => (m.emit("honk"), true))`); await B.frames(5);
      t.check("the horn is her yes, no message of its own", await B.game(`${G}.V.on > 0 && Array.isArray(ctx.hands.wire()) && ctx.hands.debug.N.sent === ${sent}`)); await A.until(`${G}.V.blocks.length === 1`, "A sees her car stand in the way", 30000);
      await A.until(`__ev.some(e => e[0] === "hands:held")`, "a cruiser has to stop and argue", 60000); await A.until(`${D}.L.units.some(u => u.heldT > 0 && u.car && u.car.speed < 0.6)`, "it brakes", 8000); const u = await A.game(`(() => { const c = ${D}.L.units.filter(u => u.car && u.mode === "chase").map(u => +u.car.speed.toFixed(1)), b = ${G}.V.blocks[0]; return { speeds: c, t: Math.max(...${D}.L.units.map(u => u.heldT || 0)), held: ${G}.V.held, b: !!b }; })()`); t.check("it stands", u.speeds.some(s => s <= 1) && u.t > 1, JSON.stringify(u)); await t.shot("held");
      await B.until(`${G}.V.t > 3.5`, "she has been in the way a while", 20000); await B.game(`(ctx.law.hold(0), window.__s = null, ctx.car.vx = 9, ctx.car.vz = 0, 1)`); await B.L(`(async () => { __lulu3d.ctx.hands.debug.getaway.stop("off"); return true; })()`); await B.frames(4); t.check("she drives off: over; and they want a word with HER now", await B.game(`!${G}.V.on && ctx.law.chasing && __ev.some(e => e[0] === "hands:block" && e[1] === false)`), await B.game(`JSON.stringify(__ev)`));
      await A.until(`${G}.V.blocks.length === 0`, "nothing in the way any more", 30000); t.check("no coins for it, on either side", await A.game(`ctx.G.coins`) === 0 && await B.game(`ctx.G.coins`) === 0);
    } finally { if (B) { t.check("B: no page errors", B.errors.length === 0, B.errors.slice(0, 2).join(" | ").slice(0, 400)); try { await B.page.close(); } catch (e) { /* gone */ } } relay.kill(); }
  },
};
