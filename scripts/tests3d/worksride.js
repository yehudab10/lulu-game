// 🎢 Riding what she built (features/works): a trip that goes round and one that gets stuck (lunch on a pole), three views, let out on her
// feet. WORKS_RIDE=move,theme,size,speed,safety,seed · WORKS_UP=1 · WORKS_TIME=night (with --shots).
const { lib } = require("./works.js"), UP = !!process.env.WORKS_UP, TIME = process.env.WORKS_TIME || "noon";
module.exports = {
  name: "worksride", viewport: UP ? { width: 390, height: 844 } : { width: 1280, height: 720 }, query: lib.query,
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, D = `__lulu3d.ctx.works.debug`, S = `${D}.plot.S`, tag = (UP ? "up-" : "") + (TIME !== "noon" ? TIME + "-" : ""), coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), near = (...a) => lib.near(t, ...a), err = () => g(`ctx.coney.debug.C.err || ""`);
    if (!await lib.there(t)) return; const c0 = await coins(); await lib.open(t, lib.ride());
    t.check("the other riders: only their shirts are dyed, not their faces", await g(`(() => { let k = ""; ctx.scene.traverse(o => { if (o.name === "works_riders") k = o.material.customProgramCacheKey(); }); return /shirts/.test(k); })()`));
    // riding it: first a trip that doesn't jam, then one that does
    const trip = async jam => {
      await near(-1, 17); await t.frames(10); await g(`(() => { const A = ${D}, K = A.plot.K, r = ${S}.B.r, P = A.R.period(r); let n = 5; while (A.R.jams(r, n) !== ${jam}) n++; K.off("works", n * P - 6); return true; })()`);
      await g(`(${D}.act.ride(), true)`); if (!await t.until(`${S}.riding && ${S}.riding.phase === "sit" && ${S}.riding.out`, "aboard", 60000)) return false;
      if (!jam) t.check("others see her in her seat, and it moves with the ride", await g(`(p => p && Math.hypot(p.x - ctx.foot.obj.position.x, p.y - ctx.foot.obj.position.y, p.z - ctx.foot.obj.position.z) < 0.7)(ctx.mp.sitSpot(4084 + ${S}.riding.seat))`)); return true;
    };
    if (!await trip(false)) return void t.check("no error", false, await err()); const dur = await g(`${S}.B.M.dur`);
    for (const [v, x] of [[0, 0.3], [1, 0.42], [2, 0.55]]) { await g(`(${S}.riding && (${S}.riding.view = ${v}, ${S}.riding.snap = true), true)`); await t.until(`!${S}.riding || ${S}.riding.A.u > ${x * dur}`, "u " + x, 60000); await t.frames(3); await t.shot(tag + "ride" + v); }
    await t.until(`!${S}.riding && __lulu3d.ctx.foot.phase === "walk"`, "back", 60000); await t.frames(5); t.check("let out on her own feet; her own ride is free", Math.abs(await g(`ctx.foot.obj.position.y`)) < 0.12 && await coins() === c0, [await coins(), c0]);
    if (await trip(true)) { await t.until(`!${S}.riding || ${S}.riding.A.stuck > 0.38`, "stuck", 60000); await g(`(${S}.riding && (${S}.riding.view = 1, ${S}.riding.snap = true), true)`); await t.frames(3); await t.shot(tag + "stuck"); t.check("a cheap one gets stuck; lunch comes up on a pole", await g(`${S}.lunch.visible`)); await t.until(`!${S}.riding`, "down again", 60000); }
    await near(4, 40); await t.shot(tag + "far"); t.check("nothing threw", !await err(), await err());
  },
};
