// 🚗 A page closed on the road south: the save says she's at metre 1,500 with two crates in the car → ▶ PLAY puts her there, driving, the crates with her.
const out = { s: 1500, dir: -1, gas: 0.5, hits: 2, cam: 0, ins: true, dep: 40, photos: [1, 2], crates: 2, bags: 20, cold: 30, mirror: 0, at: "road", gone: true, t: 1 };
module.exports = {
  name: "rentalreload", viewport: { width: 390, height: 844 }, query: "&enable=town,foot,abroad,jerusalem,telaviv,interiors,perks,atmos,sherut,km101,rental&abroad=il",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, abroad: { region: "il", at: "road" }, rental: { n: 1, out, q: 0, qT: 0, wall: 0, best: 0, bench: 0, runs: 0 } } },
  async run(t) {
    const g = t.game; console.log("   at", await g(`ctx.abroad.debug.S.at`)); await g(`(ctx.abroad.debug.S.at = "road", L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.state === "rentalDrive" && !!__lulu3d.ctx.rental.debug.X.D`, "on the road", 60000)) return; await t.frames(60);
    const s = await g(`(() => { const D = ctx.rental.debug.X.D, O = ctx.rental.S.out; return { state: ctx.state, s: D && D.s, dir: D && D.dirNow, bags: O.bags, hits: O.hits, card: document.getElementById("abroadCard").classList.contains("on") }; })()`); t.check("she's in the car where it was, facing home, with her milk", s.state === "rentalDrive" && Math.abs(s.s - 1500) < 40 && s.dir === -1 && s.bags === 20 && s.hits === 2 && !s.card, JSON.stringify(s));
  },
};
