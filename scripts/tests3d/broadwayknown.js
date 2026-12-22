// 🌟 BEING KNOWN (ci/midtown): the police who have seen her (help or hurt, never for ever), the Grill's table by how known she is, her plate on its wall.
// BWK_SHOTS=1 = pictures to BW_OUT (BW_UPRIGHT=1).
const path = require("path"), SHOTS = !!process.env.BWK_SHOTS, UP = !!process.env.BW_UPRIGHT, OUT = process.env.BW_OUT || ".";
module.exports = {
  name: "broadwayknown", viewport: UP ? { width: 390, height: 844 } : { width: 844, height: 390 }, fast: !SHOTS, query: "&enable=town,foot,interiors,law,manhattan,wallst,highlife,timessq,broadway,lulu",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: SHOTS ? "medium" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.broadway.debug", snap = async n => { if (SHOTS) await t.page.screenshot({ type: "jpeg", quality: 80, path: path.join(OUT, `bwk-${n}-${UP ? "up" : "side"}.jpg`) }); }, fame = f => g(`(() => { const c = ${D}.Stage.car(); c.f = ${f}; c.top = ${f}; c.at = Date.now(); c.r = 5; return ctx.broadway.fame(); })()`);
    const R = await g(`(() => { const K = ${D}.Known, n = 20000, out = {}; for (const [f, l] of [[0, 0], [30, 0], [100, 0], [100, 3]]) { let fan = 0, bad = 0; for (let i = 0; i < n; i++) { const k = K.sees(f, l, Math.random(), Math.random()); if (k === "fan") fan++; else if (k) bad++; } out[f + ":" + l] = [fan / n, bad / n]; } return out; })()`);
    t.check("nobody knows a nobody; a star is known by many, for better and worse; the fifth favour is rare", R["0:0"][0] + R["0:0"][1] === 0 && R["30:0"][0] < R["100:0"][0] && R["100:0"][1] > 0.15 && R["100:3"][0] < 0.1 && R["100:3"][0] > 0, JSON.stringify(R));
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "playing"`, "driving", 60000); await fame(80);
    const N = await g(`(() => { const K = ${D}.Known.force, L = ctx.law, sus = () => (typeof L.suspicion === "function" ? L.suspicion() : L.suspicion), out = {}; ctx.G.tutorial = false; L.hold(0); if (L.standDown) L.standDown(); const w = k => { L.clearWarning(); K.k = k; const r = L.notice("SPEEDING", { src: {} }); return [r, sus()]; }; out.plain = w(null); out.critic = w("critic"); L.clearWarning(); K.k = null; L.notice("SPEEDING", { src: {} }); K.k = "fan"; out.second = L.notice("SPEEDING", { src: {} }); K.k = null; out.third = L.notice("SPEEDING", { src: {} }); if (L.standDown) L.standDown(); L.clearHeat && L.clearHeat(); return out; })()`);
    t.check("a critic's warning weighs more, a fan's second one is only a warning", N.plain[0] === "warn" && N.critic[1] > N.plain[1] && N.second === "warn" && N.third === "chase", JSON.stringify(N));
    const F = await g(`(() => { const K = ${D}.Known; K.force.k = "fan"; const a = ctx.broadway.fine(); K.force.k = "critic"; const b = ctx.broadway.fine(); K.force.k = undefined; return [a.by, b.by, a.line, b.line]; })()`); t.check("Officer Tuchman: half for his mother, or half as much again", F[0] < 1 && F[1] > 1 && !!F[2] && !!F[3], JSON.stringify(F));
    // the Grill, three ways of being known
    for (const [f, want] of [[5, null], [20, "kitchen"], [80, "Your table"]]) {
      await fame(f); await g(`(ctx.interiors.wallstGrill.enter({ exit: () => L3.setState ? L3.setState("playing") : 0, door: "wallstGrill", from: "car" }), true)`); if (!await t.until(`__lulu3d.ctx.state === "interior" && window.__lulu3d.ctx.interiors.current && true || __lulu3d.ctx.state === "interior"`, "in the Grill", 60000)) return; await t.frames(40);
      const h = await t.L(`import("./js/features/interiors/engine.js").then(E => { const r = E.current(); window.__rt = r; const h = r.hots.find(q => q.id === "bwTable"); return h ? (typeof h.label === "function" ? h.label() : h.label) : null; })`); t.check(`known by ${f}: ${want || "no table"}`, want ? !!h && h.includes(want) : h === null, String(h));
      if (f === 80) {
        await t.frames(90); await snap("hello"); const c0 = await g(`ctx.wallet ? ctx.wallet.coins : 0`); await t.L(`(window.__done = 0, __lulu3d.ctx.broadway.debug.Known.debug.dine(window.__rt).then(() => window.__done = 1), true)`); await t.frames(30); await snap("ask"); let saw = false;
        for (let i = 0; i < 120 && !(await t.L(`window.__done`)); i++) { if (await g(`!!ctx.dialogOpen`)) await t.L(`(() => { const b = document.querySelector("#dialog .opt") || document.getElementById("dialog"); b.click(); return true; })()`); else if (!saw && await t.L(`!!(window.__rt.luluPose && window.__rt.luluPose.sit)`)) { saw = true; await t.frames(SHOTS ? 40 : 6); await snap("dine"); } await t.frames(12); }
        t.check("she sat, she ate, she's back on her feet, her plate's on the wall", saw && await t.L(`window.__done === 1 && !window.__rt.luluPose && !!window.__rt.set.scene.getObjectByName("LuluPlate")`), JSON.stringify({ saw, done: await t.L(`window.__done`), c0 })); await snap("plate");
      }
      await t.L(`(window.__rt.leave(), true)`); await t.until(`__lulu3d.ctx.state !== "interior"`, "out", 30000); await t.frames(10);
    }
  },
};
