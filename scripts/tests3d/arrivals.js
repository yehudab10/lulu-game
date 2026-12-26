// 🧳 Arriving somewhere (features/arrivals, ci/polish-away): the first look at a place, once a save; a touch of the stick ends
// it; afterwards she says something true about today; the ride's / the town's own line doesn't talk over it.
module.exports = {
  name: "arrivals",
  query: "&enable=arrivals,town,foot,homes,atmos,cars,manhattan,interiors,pins,world,timessq,coney,qtrain",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, A = `ctx.arrivals.debug.A`, W = `__lulu3d.ctx.arrivals.debug.A`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "a run", 60000)) return;
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.tutorial = false, true)`);
    const go = (line, id) => g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("warp"), L3.setState("playing"), window.__go = null, ctx.${line}.go(undefined, "${id}").then(v => { window.__go = !!v; }), true)`);
    const there = () => t.until(`window.__go === true && __lulu3d.state === "footRun"`, "there", 120000);

    await go("qtrain", "timessq"); await there();
    t.check("the first time at Times Square-ish: the place shows itself", await t.until(`${W}.shot === "timessq"`, "the look starts", 15000));
    await t.frames(100);
    const up = await g(`({ y: ctx.camera.position.y, d: ctx.camera.position.distanceTo(ctx.foot.pos), phase: ctx.foot.phase })`);
    t.check("…the lens is up over the street, not behind her", up.y > 3 && up.d > 8 && up.phase === "script", JSON.stringify(up));
    t.check("…and lets go of her by itself", await t.until(`!${W}.shot && __lulu3d.ctx.foot.phase === "walk"`, "over", 20000));
    const said = await g(`${A}.last`);
    t.check("she says her first line there", said && said.n === 1 && said.line === "first" && !!(await g(`${A}.said`)), JSON.stringify(said));
    t.check("she's left looking at the square (not back down Broadway)", await g(`Math.cos(ctx.cam.free.yaw) > 0.7`));

    await go("coney", "coney"); await there();
    { const n = await g(`ctx.atmos.info()`), ex = await g(`ctx.town.highwayS`); t.check("from Manhattan to Coney at noon: it's day there (it was the Vegas Strip's night)", n.night < 0.1 && n.baseNight < 0.1 && ex < 400000, JSON.stringify({ exit: ex, night: n.night, base: n.baseNight, clock: n.clock })); }
    await t.until(`${W}.shot === "coney"`, "Coney's look", 15000); await t.frames(30);
    await t.page.keyboard.down("KeyW"); const cut = await t.until(`!${W}.shot && __lulu3d.ctx.foot.phase === "walk"`, "cut short", 2500); await t.page.keyboard.up("KeyW");
    t.check("a push on the stick ends the look at once", cut);

    await g(`(ctx.arrivals.debug.TUNE.gap = 0, true)`);          // (back within a minute and a half counts as not having left: not here)
    await go("qtrain", "timessq"); await there();
    await t.until(`${W}.last && ${W}.last.id === "timessq" && ${W}.last.n === 2`, "back again", 15000);
    const again = await g(`${A}.last`);
    t.check("the second time: no camera, just her line", again && again.n === 2 && !again.shot && again.line !== "first", JSON.stringify(again));

    // what she says is what's true (a pure pick)
    const say = await g(`(() => { const D = ctx.arrivals.debug, P = D.PLACES.find(p => p.id === "timessq"), F0 = ctx.atmos.night, out = {}; out.day = D.lineFor(P, 5).k; return out; })()`);
    t.check("an ordinary day: an ordinary line", say.day === "again", JSON.stringify(say));
    await g(`(ctx.atmos.debug.time("night"), true)`); await t.frames(20);
    t.check("at night she says so", await g(`ctx.arrivals.debug.lineFor(ctx.arrivals.debug.PLACES.find(p => p.id === "timessq"), 5).k`) === "night");
    t.check("every place has a word for coming back, none too long for a bubble", await g(`ctx.arrivals.debug.PLACES.every(p => p.say.again && p.say.again.length && Object.values(p.say).flat().every(l => l.length <= 96))`), JSON.stringify(await g(`ctx.arrivals.debug.PLACES.flatMap(p => Object.values(p.say).flat()).filter(l => l.length > 96)`)));
    t.check("never in Dina's mode", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const r = ctx.arrivals.on; ctx.G.mode = m; return r === false; })()`));
  },
};
