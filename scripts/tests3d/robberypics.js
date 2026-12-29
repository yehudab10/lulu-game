// 🦹 ROBBERY PICTURES (ci/robbery, landing 1) — pictures only, phone sideways (844×390) + upright (390×844) at 2×:
// the till's menu, the drawer, the note handed over, the ladle, a pickpocket felt (the victim turning), the cop outside.
// → 3d/docs/qa/robbery-l1-<what>-<side>.png. Skipped unless ROBBERY_PICS=1.
const path = require("path");
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");
const ON = process.env.ROBBERY_PICS === "1", ONLY = process.env.ROBBERY_PICS_ONLY || "";
module.exports = {
  name: "robberypics",
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: 2,
  fast: false,
  query: "&enable=town,law,atmos,world,perks,seasons,react,underworld,homes,robbery",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    if (!ON) { t.check("robberypics: pictures only (set ROBBERY_PICS=1)", true); return; }
    const g = t.game, RB = `ctx.rob.debug`;
    const sides = [[844, 390, "side"], [390, 844, "up"]];
    const size = async (w, h) => { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); };
    const snap = async (what, side) => { await t.page.screenshot({ path: path.join(DIR, `robbery-l1-${what}-${side}.png`) }); console.log("   · shot", what, side); };
    const pickOpt = re => t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden").find(b => ${re}.test(b.textContent)); if (b) b.click(); return !!b; })()`);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`);
    await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(ctx.town.load("lakewood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood", 120000);
    await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Lakewood", 10000);
    await t.frames(30);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000);
    await g(`(${RB}.RB.force.hour = 23, ${RB}.RB.force.kidsLeave = 0, true)`);
    const roomUp = `window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "shopsPizza"`;
    const intoPizza = async () => {
      await g(`(() => { const sp = ctx.town.spot("pizza"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 0.3, 0.05, sp.z + sp.nz * 0.3); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      await g(`ctx.shops.enterShop("pizza")`);
      await t.until(`__lulu3d.state === "interior" && ${roomUp} && !!__interiors.room.data.robTill`, "inside", 60000);
      await t.until(`!__interiors.room.data.robFamily || !!__interiors.room.data.robFamily.done`, "the kid's family gone", 30000);
      await t.frames(120);
    };
    if (ONLY !== "pocket") await this.room(t, sides, size, snap, pickOpt, intoPizza);
    await this.pocket(t, sides, size, snap);
  },
  async room(t, sides, size, snap, pickOpt, intoPizza) {
    const g = t.game, RB = `ctx.rob.debug`;
    const useTill = async () => {
      await g(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "robTill"); rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
      await t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => b.offsetParent && /Look at the till/.test(b.textContent))`, "the menu", 12000);
      await t.frames(20);
    };
    await intoPizza();
    // the menu (both sides)
    for (const [w, h, side] of sides) { await size(w, h); await useTill(); await snap("menu", side); await pickOpt(`/Not now/`); await t.frames(30); }
    // the drawer (a sneak that works) — the shot mid-reach
    for (const [w, h, side] of sides) {
      await size(w, h);
      await g(`(${RB}.RB.force.roll = false, ${RB}.S.robbed = {}, true)`);
      await useTill(); await pickOpt(`/back to turn/`);
      await t.until(`__interiors.room.data.robTill.want === 1`, "the drawer", 8000);
      await t.frames(14); await snap("sneak", side); await require("../lib/qawatch.js").fists(t);
      await t.until(`!__lulu3d.ctx.rob.debug.RB.job`, "done", 15000); await t.frames(60);
    }
    // the note handed over
    for (const [w, h, side] of sides) {
      await size(w, h);
      await g(`(${RB}.RB.force.roll = false, ${RB}.S.robbed = {}, true)`);
      await useTill(); await pickOpt(`/note/`);
      await t.until(`__interiors.room.data.robTill.want === 1`, "handed over", 12000);
      await t.frames(16); await snap("note", side);
      await t.until(`__lulu3d.state === "footRun" || !__lulu3d.ctx.rob.debug.RB.job`, "done", 20000);
      if (await g(`ctx.state === "interior"`)) { await g(`(__interiors.room.leave(), true)`); }
      await t.until(`__lulu3d.state === "footRun"`, "out", 20000);
      // the cop outside
      await t.until(`__lulu3d.ctx.foot.chasing`, "the cop", 10000);
      await t.frames(24); await snap("cop", side);
      await g(`(ctx.foot.dropChase(), true)`); await t.until(`!__lulu3d.ctx.foot.chasing`, "over", 15000);
      await t.frames(30);
      if (await g(`ctx.state !== "footRun"`)) { await g(`(ctx.law && ctx.law.release ? ctx.law.release() : 0, L3.setState("playing"), true)`); await t.frames(10); await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot again", 30000); }
      if (side === "side") await intoPizza();
    }
  },
  async pocket(t, sides, size, snap) {
    const g = t.game, RB = `ctx.rob.debug`;
    // a pocket, felt: the victim turns and shouts
    await g(`(${RB}.RB.force.roll = true, ${RB}.RB.force.react = "shout", true)`);
    for (const [w, h, side] of sides) {
      await size(w, h);
      await t.until(`!!__lulu3d.ctx.homes.pedNear(__lulu3d.ctx.foot.pos.x, __lulu3d.ctx.foot.pos.z, 30, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type))`, "a grown-up walking by", 60000);
      await g(`(() => { const me = ctx.foot.pos; const m = ctx.homes.pedNear(me.x, me.z, 30, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type)); const F = ctx.foot.debug.F; F.pos.set(m.x - Math.sin(m.h) * 1.1, 0.05, m.z - Math.cos(m.h) * 1.1); F.phase = "walk"; window.__mk = m; return true; })()`);
      await t.frames(2); await g(`(ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`); await t.frames(4);
      await g(`(import("./js/features/robbery/pocket.js").then(M => M.lift(window.__mk)), true)`);
      await t.until(`[...document.querySelectorAll("#footBubbles .fbub")].some(b => !/calm-off/.test(b.className) && /THIEF|wallet|Somebody/i.test(b.textContent))`, "the victim shouts", 20000);
      await t.frames(12); await snap("pocket", side);
      await t.frames(120);
    }
  },
};
