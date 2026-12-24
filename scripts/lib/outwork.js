// What the out-to-work tests and pictures share. OW_UP=1: an upright phone; --shots: pictures.
const UP = !!process.env.OW_UP;
exports.UP = UP;
exports.base = (enable, o = {}) => Object.assign({ viewport: UP ? { width: 390, height: 844 } : { width: 844, height: 390 }, hasTouch: true, query: `&enable=outwork,${enable}&randomCalls=0`,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.OW_TIER || "low" }, f: { meta: { tutorialDone: true } } } }, o);
exports.kit = t => {
  const g = t.game, D = "ctx.outwork.debug", K = { D, shots: process.argv.includes("--shots") };
  K.shot = n => (K.shots ? t.shot((UP ? "up-" : "") + n) : null);
  K.coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  /** Wait for something; if it doesn't come, say what broke. */
  K.need = async (expr, label, ms) => { const ok = await t.until(expr, label, ms); if (!ok) console.log("  why:", await g(`JSON.stringify({ err: ${D}.OW.err, state: ctx.state, foot: ctx.foot.debug.F && ctx.foot.debug.F.phase, dlg: !!ctx.dialogOpen && document.querySelector("#dialog").textContent.slice(0, 160), log: ${D}.OW.log.slice(-4) })`)); return ok; };
  K.log = () => g(`${D}.OW.log`);
  K.town = async (id, extra = "") => {
    await g(`(L3.startRun({ mode: "cruise", quick: true }), ctx.G.invT = 9999, ctx.law && ctx.law.hold && ctx.law.hold(3600), ctx.town.load("${id}"), ${D}.OW.force.holy = false, true)`);
    if (!await t.until(`__lulu3d.state === "playing" && __lulu3d.ctx.town.loaded("${id}")`, "the town's models", 90000)) return false;
    await g(`(ctx.town.enter({ town: "${id}", exitS: ctx.town.exitOf("${id}"), speed: 0 }), true)`); await t.until(`__lulu3d.ctx.town.active`, "in town", 60000);
    await g(`(ctx.foot.start("droveOff"), ctx.atmos && (ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("clear", 0, true)) ${extra ? ", " + extra : ""}, true)`);
    return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000);
  };
  /** She stands d m in front of the first of the people with a job. */
  K.meet = async key => { if (!await t.until(`!!__lulu3d.${D}.street.F.people.find(p => p.key.startsWith("${key}"))`, key + " stands there", 20000)) return false; await g(`(() => { const p = ${D}.street.F.people.find(p => p.key.startsWith("${key}")), F = ctx.foot.debug.F, x = p.x + Math.sin(p.h) * 1.6, z = p.z + Math.cos(p.h) * 1.6; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = p.h + Math.PI; if (ctx.cam.free) ctx.cam.free.yaw = p.h + Math.PI; ctx.cam.snap(); return 1; })()`); await t.frames(30); return true; };
  K.has = re => t.L(`__lulu3d.ctx.dialogOpen && [...document.querySelectorAll("#dialog button")].some(b => ${re}.test(b.textContent))`);
  K.answer = async (re, n = 40) => { let hit = false; for (let i = 0; i < n; i++) { if (await K.has(re)) { hit = true; await t.click(re); await t.frames(8); } else if (hit) return true; else if (await t.L(`import("./js/core/dialog.js").then(m => m.isChoiceOpen())`)) await t.frames(6); else { await t.tap(0); await t.frames(6); } } return hit; };
  K.over = async (n = 40) => { for (let i = 0; i < n && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(8); } };
  /** Read whatever is said until a page expression holds. */
  K.readTill = async (expr, n = 200) => { for (let i = 0; i < n && !(await t.L(`!!(${expr})`)); i++) { if (await g(`!!ctx.dialogOpen`)) await t.tap(0); await t.frames(8); } };
  return K;
};
