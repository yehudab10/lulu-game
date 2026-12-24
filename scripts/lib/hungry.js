// The house called Seconds, for its tests (hungry, hungryways, hungryshots): into Midwood on foot, straight to a step, on until something is true.
const path = require("path"), SHOTS = process.env.HUNGRY_SHOTS || "", UP = !!process.env.HUNGRY_UP;
exports.SHOTS = SHOTS; exports.UP = UP;
exports.setup = (name, shots = false) => ({ name, viewport: shots && UP ? { width: 390, height: 844 } : { width: 844, height: 390 }, fast: !shots, query: "&enable=town,foot,interiors,hungry,gone,lulu,ruckus,broadway",
  save2d: { totalCoins: 90, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.HUNGRY_TIER || (shots ? "medium" : "low") }, f: { meta: { tutorialDone: true } } } });
exports.start = async function start(t, shots = false) {
    const SHOTS = shots, g = t.game, D = "ctx.hungry.debug", HG = `${D}.HG`, RT = `${HG}.rt`, B = `${RT}.data.hg`, W = "__lulu3d."; let n = 0;
    const snap = async k => { if (SHOTS) await t.page.screenshot({ type: "jpeg", quality: 82, path: path.join(process.env.HUNGRY_SHOTS, `hg-${k}-${UP ? "up" : "side"}.jpg`) }); };
    const tapDlg = pick => t.L(`(() => { const o = document.querySelectorAll("#dialog .opt"); if (o.length) o[${pick} < o.length ? ${pick} : 0].click(); else if (__lulu3d.ctx.dialogOpen) document.getElementById("dialog").click(); return 1; })()`);
    const err = async w => { const e = await g(`${D}.err()`); if (e) t.check(w, false, e); return e; };
    /** Go on until `w` is true: lines are tapped away, the first answer is given. every(k): pictures on the way. */
    const until = async (w, name, ms = 60000, every = null) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await t.L(w)) return true; if (await err(name)) return false; if (every) await every(n++); if (await g(`!!ctx.dialogOpen`)) await tapDlg(0); await t.frames(SHOTS ? 10 : 4); } t.check(name, false, JSON.stringify(await g(`({ st: ctx.state, step: (ctx.hungry.cur || {}).step, ph: ${RT} && ${B} && ${B}.phase, dlg: ctx.dialogOpen, mode: ${RT} && ${RT}.mode && ${RT}.mode.id, err: ${D}.err(), log: ${D}.LOG.slice(-4) })`))); return false; };
    const inside = () => t.until(`${W}ctx.state === "interior" && ${W}${RT} && ${W}${B}`, "inside", 60000), stage = async (step, o = {}, test = null, fast = !SHOTS) => { await g(`(${HG}.fast = ${fast}, ${HG}.test = ${JSON.stringify(test)}, ${D}.stage("${step}", ${JSON.stringify(o)}), true)`); return inside(); };
    const out = async () => { await t.until(`!${W}${RT} && ${W}ctx.state === "footRun"`, "out on the street", 30000); };
    const Z = [{ id: "zelnik", how: "dome", at: "thirteen" }], Z2 = Z.concat([{ id: "edna", how: "tongs", at: "soup" }]);

    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(10); await g(`(${D}.F.holy = false, ctx.town.load("midwood"), true)`); await t.until(`${W}ctx.town.loaded("midwood")`, "midwood", 60000); await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`); await t.until(`${W}ctx.town.active && !${W}ctx.town.transitioning`, "in midwood", 60000); await t.frames(10); await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`); await t.until(`${W}ctx.foot.active && ${W}ctx.foot.phase === "walk"`, "on foot", 30000);

    async function near() { return g(`(() => { const s = ctx.town.spot("pizza"), nx = s.nx || 0, nz = s.nz != null ? s.nz : 1; const w = ${D}.street.at, p = w || { x: s.x + nx * 2.5, z: s.z + nz * 2.5 }; ctx.foot.debug.teleport ? ctx.foot.debug.teleport(p.x + nx * 1.5, p.z + nz * 1.5) : (ctx.foot.pos.x = p.x + nx * 1.5, ctx.foot.pos.z = p.z + nz * 1.5); return !!w; })()`); }

    return { g, D, HG, RT, B, W, snap, tapDlg, err, until, inside, stage, out, Z, Z2, near };
};
