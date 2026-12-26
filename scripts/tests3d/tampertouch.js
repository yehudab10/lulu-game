// ☝️ A PRANK BY A REAL FINGER (features/tamper, ci/bugs-touch): on a phone the ✋ goes away the moment she starts to hold it. The finger that is still down has to count:
// real touch events on the ✋, held until the block is dark; let go early, nothing. (tamper.js forces the hold from inside.)
const W = require("../lib/qawatch.js");
module.exports = {
  name: "tampertouch", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=town,life,law,atmos,storefronts,cityhall,cameras,phone,community,places,foot,realestate,repairs,homes,houseitems,tamper,seasons&tamper=1",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) { try { await this.body(t); } finally { W.dropRelayErrors(t); } },
  async body(t) {
    const g = t.game, D = `ctx.tamper.debug`;
    // ▶ PLAY: her day starts at home, on foot, in Midwood
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY: at home")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000)) return;
    }
    if (await g(`L3.state`) !== "footRun") { await g(`(ctx.foot.start("droveOff"), true)`); }
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 20000)) return;
    await W.install(t);
    // night, frozen; no traffic of its own; the law held back; a clock we drive (tamper + the crews)
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("night"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), true)`);
    await g(`(() => { window.__tc = Date.now(); ${D}.TM.clock = () => window.__tc; if (ctx.repairs) ctx.repairs.debug.R.clock = () => window.__tc; ${D}.TM.force.holy = false; ${D}.TM.force.cop = false; ${D}.TM.force.cam = false; ${D}.TM.force.wrong = false; ${D}.reset(); return true; })()`);
    const adv = async (sec) => { await g(`(window.__tc += ${sec * 1000}, true)`); await t.frames(4); };
    await t.until(`__lulu3d.ctx.tamper.sites().length > 0`, "the sites stand", 8000);
    await t.frames(10); await W.reset(t);
    /** Stand her (still) where she'd work site `id`, facing it. */
    const standAt = async (id, off = 0) => g(`(() => { const s = ctx.tamper.sites().find(x => x.id === ${JSON.stringify(id)}); if (!s) return false; const F = ctx.foot.debug.F;
      const dx = s.stand.x - s.x, dz = s.stand.z - s.z, d = Math.hypot(dx, dz) || 1, x = s.stand.x + dx / d * ${off}, z = s.stand.z + dz / d * ${off};
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = Math.atan2(s.x - x, s.z - z); return true; })()`);
    const id = await g(`(ctx.tamper.sites().find(s => s.kind === "box") || {}).id`); if (!t.check("a junction box to try", !!id)) return;
    const cdp = await t.page.context().newCDPSession(t.page), touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] });
    await touch("touchStart", 200, 220); await t.frames(2); await touch("touchEnd"); await standAt(id); await t.frames(12);
    const hand = () => t.L(`(() => { const b = document.getElementById("tx_foot_hand"), r = b.getBoundingClientRect(); return r.width ? [r.x + r.width / 2, r.y + r.height / 2] : null; })()`), at = await hand();
    if (!t.check("the ✋ is on the screen", !!at)) return;
    await touch("touchStart", at[0], at[1]); await t.frames(8); await touch("touchEnd"); await t.frames(40); t.check("let go early: nothing goes dark, she stands there", await g(`ctx.tamper.flags().length === 0 && !${D}.TM.hold && ctx.foot.debug.F.phase === "walk"`));
    await standAt(id); await t.frames(12); const b = await hand(); await touch("touchStart", b[0], b[1]); const dark = await t.until(`__lulu3d.ctx.tamper.flags().some(f => f.id === "dark")`, "dark", 12000);
    t.check("a finger held on ✋ does it to the end", dark, JSON.stringify(await g(`${D}.TM.log.slice(-4)`))); await touch("touchEnd"); await t.frames(10); t.check("…and lets go of it afterwards", !await t.L(`import("./js/input.js").then(m => m.input.interactHeld)`));
  },
};
