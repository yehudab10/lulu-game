// 🏗️ What she builds (features/works), Coney Island's empty plot: Mr. Fink's plans (the ride stands there while she chooses; no
// coins till she says so), the hole → the scaffold → the ribbon, the
// box, the save (there next time), tearing it down and building another. Riding it: worksride.js. WORKS_UP=1 · WORKS_TIME=night
// (with --shots) · WORKS_RIDE=move,theme,size,speed,safety,seed
const UP = !!process.env.WORKS_UP, TIME = process.env.WORKS_TIME || "noon";
const lib = module.exports.lib = {
  query: "&enable=works,coney,town,atmos,world,day,foot,useit,interiors,decor,clothes,houseitems",
  async there(t, spot = [-96, 84]) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return false;
    await g(`(ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.time(${JSON.stringify(TIME)}), ctx.coney.debug.C.force.shut = false, true)`);
    await g(`(window.__go = null, ctx.coney.go("boardwalk").then(v => window.__go = !!v), true)`); if (!await t.until(`window.__go === true && __lulu3d.ctx.foot.phase === "walk" && (__lulu3d.ctx.coney.attraction("works") || {}).ready`, "in Coney Island, the plot is there", 120000)) { console.log(await g(`JSON.stringify([ctx.coney.debug.C.err])`)); return false; }
    return true;
  },
  open: async (t, r) => { const g = t.game, D = `__lulu3d.ctx.works.debug`; const n = await g(`(() => { const r = ${JSON.stringify(r)}, n = ${D}.B.cost(${D}.R.clean(r)); ctx.works.remove("coney:extra"); ctx.works.raise(r, "coney:extra", { paid: n }); const o = ${D}.D().lots["coney:extra"]; o.openAt = Date.now(); return n; })()`); await t.until(`${D}.plot.S.mode === "open"`, "it stands, open", 15000); return n; },
  ride: () => { const R = (process.env.WORKS_RIDE || "swing,herring,1,1,0,77").split(","); return { move: R[0], theme: R[1], size: +R[2], speed: +R[3], safety: +R[4], seed: +R[5] }; },
  near: async (t, x, z, h = Math.PI) => { await t.game(`(() => { const p = ctx.coney.plot("extra"), F = ctx.foot.debug.F, w = ctx.coney.toWorld(p.x + ${x}, p.z + ${z}); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.h = ${h}; F.lulu.obj.rotation.y = ${h}; ctx.cam.free.reset(${h}); ctx.cam.snap(); return true; })()`); await t.frames(20); },
  opt: async (t, re) => { if (!await t.until(`__lulu3d.ctx.dialogOpen`, "asked " + re, 8000)) return; await t.frames(20); await t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => { if (!${re}.test(b.textContent)) return false; for (let n = b; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.visibility === "hidden" || c.display === "none" || +c.opacity < 0.5) return false; } return true; })`, "offered " + re, 20000); await t.frames(4); await t.click(re); await t.frames(6); },
};
Object.assign(module.exports, {
  name: "works", viewport: UP ? { width: 390, height: 844 } : { width: 1280, height: 720 }, query: lib.query,
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, D = `__lulu3d.ctx.works.debug`, S = `${D}.plot.S`, tag = (UP ? "up-" : "") + (TIME !== "noon" ? TIME + "-" : ""), coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), near = (...a) => lib.near(t, ...a), opt = re => lib.opt(t, re), err = () => g(`ctx.coney.debug.C.err || ""`);
    if (!await lib.there(t)) return; const c0 = await coins();
    await near(0.4, 18.4); await t.shot(tag + "empty"); t.check("the empty plot offers its ✋", /SOMETHING LOUD/.test(await g(`(p => p ? p.label : "")(ctx.foot.debug.interactables())`)), await err());
    // the plans
    await near(1.6, 16.6); await g(`(${D}.act.plans(), true)`); if (!await t.until(`${S}.ui && ${S}.B`, "Fink unrolls the plan", 15000)) return void t.check("no error", false, await err());
    await t.frames(150); await t.shot(tag + "plan"); await opt(/^It’s about|^It's about/); await t.frames(10); await t.shot(tag + "themes"); await t.frames(4);
    for (let i = 0; i < 4 && !await t.L(`[...document.querySelectorAll("#dialog .opt")].some(b => /herring/i.test(b.textContent))`); i++) await opt(/Something else/); await opt(/herring/i); await t.frames(20);
    t.check("a word changes, the ride on the plot changes with it; nothing paid yet", await g(`${S}.B.r.theme`) === "herring" && await coins() === c0);
    await opt(/Not today/); await t.frames(20); t.check("not today: the plan is rolled up, the old sign is back, no coins", await g(`!${S}.ui && ${S}.mode === "empty" && !${S}.B && !ctx.works.state("coney:extra")`) && await coins() === c0);
    // a known ride, bought through the same door
    const r = lib.ride();
    const cost = await g(`(() => { const r = ${JSON.stringify(r)}, n = ${D}.B.cost(${D}.R.clean(r)); window.__m = ctx.works.raise(r, "coney:extra", { paid: n }); return n; })()`);
    await t.until(`${S}.mode === "site"`, "the hoarding is up", 15000); await near(0, 25);
    for (const [n, p] of [["hole", 0.15], ["frame", 0.5], ["late", 0.85]]) { await g(`(${D}.D().lots["coney:extra"].t0 = Date.now() - ${p} * ${D}.get("coney:extra").mins * 60000, true)`); await t.frames(90); await t.shot(tag + n); t.check(`${n}: the stage says so`, await g(`ctx.works.state("coney:extra").stage`) === (p < 0.3 ? "hole" : "frame"), await err()); }
    await g(`(${D}.D().lots["coney:extra"].t0 -= 36e5, true)`); if (!await t.until(`${S}.mode === "ready"`, "finished", 15000)) return void t.check("no error", false, await err());
    await near(-7.4, 18.5); await t.shot(tag + "ribbon"); await g(`(${D}.act.cut(), true)`); for (let i = 0; i < 6 && await g(`${S}.mode`) !== "open"; i++) { await t.key("Enter"); await t.frames(20); } await t.frames(16); await t.shot(tag + "open");
    t.check("the ribbon is cut: it's open", await g(`ctx.works.state("coney:extra").stage`) === "open", await err());
    // the box
    await g(`(${D}.earn(9000), true)`); const box = await g(`ctx.works.state("coney:extra").box`); t.check(`customers paid (${box} coins in ten beats for a ${cost}-coin ride)`, box > cost / 240 * 8 && box < cost / 240 * 20); await g(`(window.__n = ${D}.wire() && 0, true)`);
    await near(-1, 17); await g(`(${D}.act.talkOp(), true)`); await t.until(`__lulu3d.ctx.dialogOpen`, 'he asks', 8000); await t.frames(24); await t.shot(tag + 'box'); await opt(/Empty the box/); await t.frames(30); console.log(await g(`JSON.stringify([ctx.dialogOpen, !!${S}.riding, document.querySelector('#dialog').textContent.slice(0, 200)])`)); await t.key("Enter"); await t.frames(20); t.check("the box goes into her pocket, once", await coins() === c0 + box && await g(`ctx.works.state("coney:extra").box`) === 0, [await coins(), c0 + box]); await opt(/Not now/); await t.frames(10);
    // it's there next time
    const saved = await t.L(`import("./js/core/save.js").then(m => { m.saveNow(); return JSON.parse(localStorage.getItem("lulu3dSave")).f.works.lots["coney:extra"].r.theme; })`); t.check("it's in her save", saved === r.theme);
    await g(`(ctx.works.debug.rebuild(), true)`); t.check("built again from the save", await t.until(`${S}.mode === "open" && ${S}.B.r.move === "${r.move}"`, "again", 15000));
    await near(4, 40); await t.shot(tag + "far"); await g(`(ctx.works.remove("coney:extra"), true)`); t.check("torn down: the empty plot is back, ready for another", await t.until(`${S}.mode === "empty"`, "empty", 15000) && await g(`ctx.works.lots("coney")[0].free`)); t.check("nothing threw", !await err(), await err());
  },
});
