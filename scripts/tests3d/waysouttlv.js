// 🚪 A FINGER CAN GET OUT AGAIN, the flat on paper in Tel Aviv (test waysout checks the source): the elevator's crank and the tank's taps (a button of their
// own), the picture of the floor on the crane (a tap anywhere). Upright AND sideways, by a real finger.
module.exports = {
  name: "waysouttlv", hasTouch: true, viewport: { width: 390, height: 844 }, query: "&enable=town,useit,foot,homes,unstuck,atmos,telaviv,onpaper,ilhotel,interiors,deadsea&abroad=il&town=telaviv",
  save2d: { totalCoins: 9000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.onpaper.debug", W = "__lulu3d." + D, K = await require("../lib/waysout.js")(t); await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.onpaper.here() && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "in Tel Aviv", 150000)) return;
    await g(`(ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${D}.G.force.shut = false, ${D}.G.force.day = "d1", (() => { const p = ${D}.hole(); p.kind = "solid"; p.goneAt = 99; p.mine = 1; p.f = 4; ${D}.S.p = p; ${D}.rebuild(); return 1; })(), 1)`);
    const at = async (x, z) => { await g(`(() => { const w = ${D}.SITE.world(${x}, 0, ${z}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); return 1; })()`); await t.frames(8); }; await at(6.4, 12);
    const t0 = []; await K.leaves("the floor on the crane", async () => { await g(`(window.__u = 0, (() => { const p = ${D}.S.p; ${D}.up(p).then(() => window.__u = 1); })(), 1)`); await t.frames(26); }, `window.__u === 0`, async () => { t0.push(await g(`ctx.time`)); await K.tap(); await t.until(`window.__u === 1`, "skipped", 4000); t0.push(await g(`ctx.time`)); }); t.check("…it was the tap, not the end of the picture", t0.length === 4 && t0[1] - t0[0] < 1.5 && t0[3] - t0[2] < 1.5, t0.map(x => x.toFixed(1)).join());
    await g(`(() => { const p = ${D}.S.p; p.f = 6; p.done = true; ${D}.moveIn(); ${D}.S.home.day = "d0"; ${D}.rebuild(); return true; })()`); await at(5.1, 5);
    await K.leaves("the elevator's crank", () => g(`(${D}.vaad.lift(), 1)`), `!!${W}.vaad.LF.on`, K.button("the elevator's crank", "tx_vaadOff", /LEAVE IT/));
    await K.leaves("the tank's taps", () => g(`(${D}.vaad.tank(), 1)`), `!!${W}.vaad.TK.on`, K.button("the tank's taps", "tx_vaadOff", /LEAVE IT/));
    t.check("…neither counts as done", await g(`!${D}.S.vaad.did.lift && !${D}.S.vaad.did.tank`)); t.check("nothing threw", !(await g(`${D}.G.err`)), await g(`${D}.G.err`));
  },
};
