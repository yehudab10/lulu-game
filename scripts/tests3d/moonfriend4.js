// 👯 A friend whose game knows no moon (an older copy; here: ?moon=0) sits on the other couch: she gets an ordinary flight, up at the same second and home again, while the other one goes on to the moon alone.
const LIB = require("../space/moonfriendlib.js"), { F, on, MW, SH, at } = LIB, PORT = 27000 + ((process.pid + 8311) % 17000);
module.exports = {
  name: "moonfriend4", fast: "real", query: LIB.Q(PORT), viewport: { width: 640, height: 360 }, save2d: Object.assign({}, LIB.S2, { mpName: "Asker" }), save3d: LIB.S3,
  async run(t) {
    let W = null;
    try {
      W = await LIB.open(t, PORT, { moon: 0 }); const { A, B } = W, both = f => Promise.all([A, B].map(f)); t.check("her game knows no moon", !(await B.game(`ctx.space.moon.live()`))); const c0 = await LIB.coins(B); await LIB.asked(W, t); await LIB.offer(A, `${MW}.offers("hangar")`, "strap"); await both(P => P.t.until(`!!${on}`, "in she goes", 40000)); const to = await both(P => P.game(`${on}.to || ""`)); t.check("one to the moon, one the short way", to[0] === "moon" && !to[1], JSON.stringify(to));
      await LIB.liftoff([A, B], 3); const t0 = await both(P => P.game(`${on}.t0`)); t.check("the same second", Math.abs(t0[0] - t0[1]) < 0.11, JSON.stringify(t0)); await LIB.liftoff([A, B]); at("off the ground"); await A.K.until(`r.phase === "window"`, "the window"); await B.K.until(`r.phase === "window"`, "the window"); await A.M.at("m_walk", 1.5); at("one is on the moon"); const a = await LIB.see(A); t.check("she stands on the moon, alone", a.on && await A.game(`${SH}.walkers().length === 0`), JSON.stringify(a));
      await B.game(`(window.__home = null, true)`); await B.L(`import("./js/core/ctx.js").then(m => { m.on("space:home", e => { window.__home = { how: e.how, to: e.to || "", way: e.way }; }); return true; })`); await B.K.step(12, undefined, false); await B.game(`(${on} && (${on}.leave = true), true)`); for (let i = 0; i < 420 && await B.game(`!!${on}`); i++) { await B.K.step(1); await B.frames(1); } const h = await B.game(`window.__home`); t.check("the friend is home from an ordinary flight", h && h.how === "home" && !h.to && h.way === "friend" && await B.game(`ctx.state === "footRun" && !ctx.view`), JSON.stringify(h)); t.check("for nothing", await LIB.coins(B) === c0); at("the friend is home");
      await A.K.step(3, undefined, false); await A.frames(10); const a2 = await LIB.see(A); t.check("up there nothing broke", a2.on && a2.phase === "m_walk", JSON.stringify(a2)); await A.M.home("A"); const a3 = await LIB.see(A); t.check("and she gets home", a3.st === "footRun" && a3.n === 1 && !a3.tk && !(await A.game(`${F}.mate`)), JSON.stringify(a3));
    } catch (e) { t.check("threw", false, String(e && e.stack || e).slice(0, 700)); } finally { if (W) await W.close(); }
  },
};
