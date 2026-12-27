// 🧱 THE HANDBALL WALL (features/handball), by real presses: the wall stands and she can't walk through it · ✋ serves, ✋ at the right moment returns, the rally counts ·
// a ball she leaves ends it, her best is kept · Faigy: a game to seven, points go to the right side · walking off ends it · Shabbos: no ball
const { SAVES } = require("../lib/ball.js"), UP = process.env.BALL_UP === "1", G = `ctx.handball.debug.G`;
module.exports = Object.assign({
  name: "handball", viewport: UP ? { width: 390, height: 844 } : { width: 844, height: 390 }, hasTouch: UP, query: "&enable=handball,foot,town,world,atmos,earn,manhattan,chopper",
  async run(t) {
    const g = t.game, U = (c, w, ms) => t.until(`(() => { const ctx = __lulu3d.ctx; return !!(${c}); })()`, w, ms), shot = n => t.shot(n + (UP ? "U" : ""));
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await U(`ctx.state === "playing"`, "a run")) return; await g(`(ctx.G.invT = 9999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.town.load("manhattan"), true)`); if (!await U(`ctx.town.loaded("manhattan")`, "Manhattan", 120000)) return;
    await g(`(ctx.town.enter({ town: "manhattan", exitS: ctx.town.exitOf("manhattan"), speed: 0 }), true)`); if (!await U(`ctx.town.active`, "in Manhattan", 60000)) return; await g(`(ctx.foot.start("droveOff"), true)`); await U(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot", 30000);
    await t.L(`Promise.all([import("./js/features/manhattan/data.js"), import("./js/features/chopper/data.js")]).then(([m, c]) => { window.__put = (x, z, h = Math.PI) => { const F = __lulu3d.ctx.foot.debug.F, X = m.ORIGIN.x + c.WALL.x + x, Z = m.ORIGIN.z + c.WALL.z + z; F.pos.set(X, 0, Z); F.lulu.obj.position.set(X, 0, Z); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = h; }; window.__at = () => { const p = __lulu3d.ctx.foot.pos; return [p.x - m.ORIGIN.x - c.WALL.x, p.z - m.ORIGIN.z - c.WALL.z]; }; __put(1.6, 7.3); return true; })`);
    const put = (x, z) => t.L(`(__put(${x}, ${z}), true)`), label = () => g(`(() => { const p = ctx.foot.debug.interactables(); return p ? p.label : null; })()`);
    if (!await U(`${G} && ${G}.on`, "the wall's game is loaded", 30000)) return; await g(`(${G}.force.hour = 3, true)`); await t.frames(20); await shot("wall");
    await put(0, 1.8); await g(`(ctx.cam.free.yaw = Math.PI, true)`); await t.frames(2); await t.page.keyboard.down("w"); await t.frames(50); await t.page.keyboard.up("w"); const w = await t.L(`__at()`); t.check(`the wall is solid (${w.map(v => v.toFixed(1))})`, w[1] > 0 && w[1] < 1.4 && Math.abs(w[0]) < 1);
    // ── alone: a rally ──
    await put(1.6, 7.2); await t.frames(6); t.check("✋ HIT THE BALL AT THE WALL", /HIT THE BALL/.test(await label() || ""), String(await label())); await t.key("e");
    /** she stands where the ball will be met and presses when it's there, n times */
    const blind = []; const rally = async n => { for (let i = 0; i < n; i++) { if (!await U(`${G}.meet && ${G}.g && ${G}.g.p[${G}.g.i] === ctx.handball.debug.game.ME() && ${G}.fl && ${G}.fl.t < 0.4`, "her turn", 15000)) return i; const m = await g(`${G}.meet`); await put(m.x + 0.4, m.z + 0.5); await U(`!${G}.fl || ${G}.fl.t > ${G}.meet.t - 0.1`, "it comes", 8000); if (i === 1) await shot("rally");
      { const r = await g(`(() => { const o = ctx.scene.getObjectByName("Handball").children[2], v = o.getWorldPosition(new o.position.constructor()).project(ctx.camera); return [v.x, v.y]; })()`); if (Math.abs(r[0]) > 1 || r[1] < -1) blind.push(r.map(q => +q.toFixed(2))); } await t.page.keyboard.press("e"); await t.frames(1); if (!await U(`${G}.fl && ${G}.fl.t < 0.3 || ${G}.mode === "rest"`, "hit", 5000) || await g(`${G}.mode === "rest"`)) return i; } return n; };
    await g(`(${G}.force.side = 0, true)`); const k = await rally(6); t.check(`six returns in a row, counted (${k})`, k === 6 && await g(`${G}.g.n`) === 7, String(await g(`JSON.stringify(${G}.g)`)));
    t.check("where to stand is in the picture every time", blind.length === 0, JSON.stringify(blind));
    await put(-6, 12); await U(`${G}.mode === "rest"`, "she leaves it: the rally ends", 10000); t.check("her best is kept", await g(`ctx.handball.debug.S.best`) === 6, String(await g(`ctx.handball.debug.S.best`)));
    // ── Faigy ──
    await g(`(ctx.handball.debug.game.G.g = null, ${G}.force.hour = 12, ${G}.askT = 0, true)`); if (!await U(`!!${G}.npc`, "Faigy", 20000)) return; await put(4.6, 8.4); await t.frames(6); t.check("✋ PLAY FAIGY", /PLAY FAIGY/.test(await label() || ""), String(await label())); await shot("faigy"); await t.key("e"); await U(`${G}.g && ${G}.g.p.length === 2`, "the game's on", 5000);
    await put(1, 7); await U(`ctx.time > ${G}.wait`, "ready", 5000); await t.frames(3); t.check("her serve", (await label()) === "🧱 SERVE", String(await label())); await t.key("e"); await U(`${G}.g.n >= 2 || ${G}.g.s[0] + ${G}.g.s[1] > 0`, "Faigy answers (or lets it go)", 15000); await shot("game");
    await put(5.5, 9); await U(`${G}.g && ${G}.g.s[0] + ${G}.g.s[1] >= 3`, "points are played while she stands in the corner", 90000).catch(() => { });
    const s = await g(`${G}.g && ${G}.g.s.slice()`); t.check(`Faigy serves on and takes the points (${s})`, !!s && s[1] >= 2);
    await put(20, 25); await U(`!${G}.g`, "walking off ends it", 15000); t.check("nothing to close, she's walking", await g(`ctx.state === "footRun" && ctx.foot.phase === "walk" && !ctx.dialogOpen && !document.querySelector(".day-chip .ok")`));
    await put(1.6, 7.2); await g(`(ctx.handball.debug.B.holy = true, true)`); await t.frames(25); t.check("Shabbos: no ball, no ✋", !/🧱/.test(await label() || "") && !await g(`!!ctx.scene.getObjectByName("Handball")`), String(await label()));
  },
}, SAVES);
