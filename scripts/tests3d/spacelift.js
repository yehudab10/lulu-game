// 🛗 SCHLEP-X: a seat in her pocket and the rocket just gone without her: the lift always answers (how long, and that her seat waits), she is called when it's hers, and then it takes her. In words she can SEE from where she stands.
const C = "ctx.space.debug.clock", B = "ctx.space.debug.Ways.debug", RD = "ctx.space.debug.Orbit.debug.RD";
module.exports = {
  name: "spacelift", viewport: { width: 390, height: 844 }, hasTouch: true, query: "&space=1&enable=space,roadster,landmarks,foot,atmos,world",
  save2d: { totalCoins: 4000, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, hear = async (re, n = 150) => { for (let i = 0; i < n; i++) { const s = await t.L(`[...document.querySelectorAll("body *")].filter(e => !e.children.length && e.textContent.trim() && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden").filter(e => { const r = e.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; }).map(e => e.textContent).join(" | ")`); if (re.test(s)) return true; await t.frames(2); } return false; };
    const clock = s => g(`(window.__c0 = [900 * 1100 + ${s}, ctx.time], ${C}.force.rest = false, ${C}.force.end = "go", ${C}.force.t = () => window.__c0[0] + ctx.time - window.__c0[1], true)`), tap = async () => { await t.page.keyboard.down("KeyE"); await t.frames(2); await t.page.keyboard.up("KeyE"); await t.frames(3); };
    await g(`(L3.startRun({ mode: "cruise", quick: true, s: 10250 }), ctx.G.invT = 1e9, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`); await t.until(`window.__lulu3d.state === "playing"`, "on the road", 60000); await clock(-40); await g(`${B}.stand(20, -40)`);
    await t.until(`window.__lulu3d.state === "footRun" && window.__lulu3d.ctx.foot.phase === "walk" && window.__lulu3d.ctx.space.site.built()`, "the site", 120000); await g(`(${B}.S.tk = { way: "rich", role: "guest" }, ${B}.stand(47.4, -57.2), true)`);
    // it is just leaving: behind the rope, and why hers is another one
    await clock(-19); t.check("sent behind the rope with a seat in her pocket: hers is the next one", await hear(/all onions|This one is cargo/));
    await clock(60); await g(`${B}.stand(47.4, -57.2)`); await t.frames(30); await tap(); t.check("the lift while it's out: how long, where she can read it", await hear(/About (a|\d+) minute/)); t.check("nobody took her seat, nobody took her up", await g(`!${RD}.on && !!${B}.S.tk`)); await t.shot("spacelift-out");
    await clock(236); t.check("it's back: she is called", await hear(/Your seat is ready|Now it's you/, 260)); for (let i = 0; i < 14 && !(await g(`!!${RD}.on`)); i++) { await tap(); await t.frames(30); } t.check("and up she goes", await g(`!!${RD}.on`)); await g(`(${RD}.on && (${RD}.on.leave = true), true)`); await t.frames(20);
    // without a seat it's only the joke, and nobody calls her
    await t.until(`!window.__lulu3d.${RD}.on`, "out again", 60000); await g(`(${B}.S.tk = null, ${C}.book(null), true)`); await clock(200); await g(`${B}.stand(47.4, -57.2)`); await t.frames(30); await clock(236); t.check("nobody without a seat is called", !(await hear(/Your seat is ready|Now it's you/, 120)));
  },
};
