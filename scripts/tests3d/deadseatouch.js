// 👆 THE DEAD SEA BY THUMB (ci/il-sea), upright here, sideways in `deadseatouchwide`: into the water by stick, JUMP and ROLL as they stand on the
// screen, two rolls = the eyes → the blind walk to the shower following the lady with the hat → the mud with a finger on the picture → dry, BOO, rinse.
function make(wide) {
  return {
    name: wide ? "deadseatouchwide" : "deadseatouch", hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
    query: "&enable=town,useit,foot,homes,atmos,deadsea,interiors,perks,clothes&abroad=il&town=deadsea",
    save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
    async run(t) {
      const g = t.game, D = "ctx.deadsea.debug", W = "__lulu3d.ctx.deadsea.debug", H = wide ? 390 : 844, cdp = await t.page.context().newCDPSession(t.page);
      const finger = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) });
      const rect = js => t.L(`(() => { const e = ${js}; if (!e) return null; const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, h = document.elementFromPoint(x, y); return { x, y, w: b.width, h: b.height, top: !!h && (h === e || e.contains(h)), in: b.x >= -1 && b.y >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1 }; })()`);
      const tapAt = async (what, js) => { const r = await rect(js), ok = !!r && r.w >= 40 && r.h >= 40 && r.top && r.in; t.check(`${what}: a button a finger can hit`, ok, JSON.stringify(r)); if (!r) return false; await finger("touchStart", [[r.x, r.y]]); await t.frames(3); await finger("touchEnd", []); await t.frames(2); return true; };
      const HAND = `document.querySelector("#tx_foot_hand")`, put = (x, z, h) => g(`(() => { const F = ctx.foot.debug.F, w = ctx.deadsea.toWorld(${x}, ${z}); F.pos.set(w.x, 0, w.z); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${h}; F.h = ${h}; ctx.cam.free.yaw = ${h}; return true; })()`), label = () => g(`(ctx.foot.debug.interactables() || {}).label || ""`);
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.ctx.deadsea.in() && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "at Ein Kvetch", 120000)) return;
      await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${D}.C.force.shut = false, true)`);
      await finger("touchStart", [[wide ? 420 : 200, 150]]); await finger("touchEnd", []); await t.frames(10);
      const b = await rect(`document.querySelector("#stickBase")`) || { x: 80, y: H - 110 }, push = async (x, y) => { await finger("touchMove", [[b.x + x * 45, b.y + y * 45]]); };
      await put(8, -46, Math.PI); await t.frames(5); await finger("touchStart", [[b.x, b.y]]); await push(0, -1); t.check("the thumb walks her in and the water takes her", await t.until(`${W}.FL.on`, "floating", 30000)); await t.frames(40); await finger("touchEnd", []); await t.frames(150); await t.shot("float");
      await tapAt("JUMP = stand up", `document.querySelector("#tJump")`); t.check("she stands, for a moment", await t.until(`${W}.FL.B.stand > 0 || ${W}.FL.B.tries > 0`, "standing", 2000)); await t.frames(330);
      await tapAt("✋ = the paper", HAND); t.check("she reads", await t.until(`${W}.FL.reading`, "reading", 3000)); await t.frames(20);
      await tapAt("ROLL", `document.querySelector("#tRoll")`); await t.frames(12); await tapAt("ROLL again, in time", `document.querySelector("#tRoll")`); if (!await t.until(`${W}.E.on`, "in the eyes", 5000)) await g(`(${D}.start(), true)`);
      t.check("two in time: her eyes", await g(`${D}.E.on`)); if (!await t.until(`${W}.E.ph === "walk"`, "blind on the sand", 20000)) return; await t.frames(20); await t.shot("blind");
      // the walk: listen to the lady with the hat only
      await finger("touchStart", [[b.x, b.y]]); let k = 0; const t0 = await g(`ctx.time`);
      for (; k < 160 && await g(`${D}.E.ph === "walk" && Math.hypot(${D}.E.x - 22, ${D}.E.z + 15.3) > 2.2`); k++) { const w = await g(`(() => { const a = ${D}.E.told.filter(q => q.v === "bubby"), l = a[a.length - 1]; return l ? ${D}.way(${D}.E.x, ${D}.E.z, ctx.cam.free.yaw) : "wait"; })()`); await (w === "on" ? push(0, -1) : w === "left" ? push(-0.75, -0.6) : w === "right" ? push(0.75, -0.6) : w === "back" ? push(0.9, 0.35) : push(0, 0)); await t.frames(8); }
      await finger("touchEnd", []); await t.frames(3); const took = await g(`ctx.time`) - t0; t.check(`by voice alone to the shower (${took.toFixed(0)} s)`, k < 160 && took < 75, String(took)); await t.shot("near");
      await tapAt("✋ = the chain", HAND); t.check("the water runs", await t.until(`${W}.E.ph === "shower" || !${W}.E.on`, "the shower", 3000)); t.check("and she can see", await t.until(`!${W}.E.on && !document.querySelector(".ds-eyes.on")`, "eyes open", 12000));
      // the mud: a finger on the picture
      await put(-28, -31, -2); await t.frames(12); t.check("the mud's ✋", /MUD/.test(await label()), await label()); await tapAt("the mud", HAND); if (!await t.until(`${W}.M.on`, "in the mud", 4000)) return; // (DONE before she's all covered: the same press put her straight back in, there was no way out but rubbing it on everywhere)
      await t.frames(20); await tapAt("DONE", HAND); await t.frames(14); t.check("DONE takes her out of the mud again, and she stays out", !(await g(`${D}.M.on`)) && await g(`ctx.foot.phase`) === "walk", String(await g(`ctx.foot.phase`)));
      await tapAt("the mud", HAND); if (!await t.until(`${W}.M.on`, "in the mud", 4000)) return; await t.frames(40);
      const cx = (wide ? 844 : 390) / 2, cy = H / 2, u = H; for (const [x, y] of [[0, -0.2], [0.16, 0], [-0.16, 0], [0, 0.02], [0, 0.22]]) { await finger("touchStart", [[cx + x * u, cy + y * u]]); for (let i = 0; i < 16; i++) { await finger("touchMove", [[cx + x * u + (i % 2 ? 1 : -1) * u * 0.035, cy + y * u + (i % 4 < 2 ? 1 : -1) * u * 0.02]]); await t.frames(3); } await finger("touchEnd", []); if (y === 0.02) await t.shot("mud"); }
      t.check("a finger puts it on, all of it", await t.until(`!${W}.M.on && ${W}.M.cov.every(c => c > 0.8)`, "covered", 15000), await g(`JSON.stringify(${D}.M.cov)`));
      await put(-20, -26, Math.PI); await g(`(${D}.M.dry = 0.98, true)`); await t.until(`${W}.stiff()`, "dry", 8000); await finger("touchStart", [[b.x, b.y]]); await push(0, -1); const s0 = await g(`ctx.foot.pos.z`); await t.frames(60); const sp = Math.abs(await g(`ctx.foot.pos.z`) - s0); await finger("touchEnd", []); t.check(`dry, she walks like a statue (${sp.toFixed(1)} m in a second)`, sp > 0.2 && sp < 2.2);
      t.check("stand still and people come to look", await t.until(`${W}.M.n > 0`, "somebody looks", 40000)); await t.frames(10); await t.shot("statue"); t.check("BOO is the ✋", /BOO/.test(await label()), await label()); await tapAt("boo", HAND); t.check("they run", await t.until(`${W}.M.view.some(v => v.runT > 0)`, "running", 2000));
      await put(22, -16.8, 0); await t.frames(12); t.check("the shower's ✋", /WASH/.test(await label()), await label()); await tapAt("the shower", HAND); t.check("clean again", await t.until(`!${W}.M.over && __lulu3d.ctx.foot.phase === "walk"`, "clean", 9000)); t.check("nothing threw", !(await g(`${D}.C.err`)), await g(`${D}.C.err`));
    },
  };
}
module.exports = make(false); module.exports.make = make;
