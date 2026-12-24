// 🫱 THE FAVORS, PLAYED (features/guys/jobs.js + stairs.js, ci/il-office), in Jerusalem: Zvika's table up three floors and, when he calls, down again · Ruchie's soup
// carried without running (and with) · Avi's gate stood at, well and badly · the row in his own menu. GJ_PART=<names> runs only those parts.
const PART = (process.env.GJ_PART || "").split(",").filter(Boolean);
module.exports = {
  name: "guysjobs", viewport: { width: 844, height: 390 }, query: "&enable=town,foot,interiors,pins,phone,guys,sem,ilhotel,homes&abroad=il&town=jerusalem",
  save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, D = "ctx.guys.debug", coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const step = async (n, fn) => { if (PART.length && !PART.includes(n)) return; try { await fn(); } catch (e) { t.check(`${n}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    const talk = async (done, pickOf = () => -1, max = 160) => { for (let i = 0; i < max; i++) { if (await g(done)) return true; const o = await opts(); if (o.length) { const k = await pickOf(o); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); await t.frames(3); continue; } } else if (await g(`!!ctx.dialogOpen`)) await t.L(`document.getElementById("dialog").click()`); await t.frames(4); } return false; };
    const re = (...r) => o => { for (const x of r) { const k = o.findIndex(s => x.test(s)); if (k >= 0) return k; } return -1; };
    const put = id => g(`(() => { const w = ctx.guys.whereIs("${id}"), F = ctx.foot.debug.F; F.pos.set(w.x + 0.8, 0, w.z + 0.8); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); return true; })()`);
    if (!await t.until(`__lulu3d.state === "title"`, "the title", 60000)) return; await g(`(ctx.guys.debug.reset(), true)`); const c0 = await coins(); await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in Jerusalem", 120000)) return; await g(`(ctx.il.IL.force = { day: 1, hour: 11 }, ctx.law && ctx.law.hold && ctx.law.hold(3600), true)`);
    const stairs = async label => { await t.until(`__lulu3d.state === "interior" && __lulu3d.${D}.SX.rt && __lulu3d.${D}.SX.rt.ready`, label, 60000); await g(`(Object.assign(${D}.SX, { auto: 1, speed: 4 }), true)`); await talk(`ctx.state === "footRun"`, () => 0, 400); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "back on the street", 60000); };
    await step("table", async () => {
      await put("zvika"); await t.frames(10); await g(`(window.__z = ctx.jlmdo.debug.guideMenu ? 1 : 0, true)`); await t.tap(0); const o = []; await talk(`ctx.state === "interior"`, x => { o.push(x.join("|")); return re(/Can I help you/, /Of course/)(x); }); t.check("the row is in Zvika's own menu, beside his game", o.some(x => /Play a game/.test(x) && /Can I help you/.test(x)), o[0]);
      await stairs("the stairs"); t.check("up three floors: he owes her", await g(`ctx.guys.owes("zvika")`)); await talk(`!ctx.dialogOpen`); t.check("his name opens Window 4", await g(`ctx.guys.use("zvika", "window").ok`)); await g(`(${D}.S.t += 400, true)`); await talk(`${D}.S.g.zvika.debt.coming === 1 && !ctx.dialogOpen`, re(/on my way/)); await g(`(ctx.guys.biz("zvika").act(), true)`); await talk(`ctx.state === "interior"`); await stairs("the stairs, down"); t.check("down again: even", await g(`ctx.guys.standing("zvika") === "even"`)); await talk(`!ctx.dialogOpen`);
    });
    await step("soup", async () => {
      await g(`(ctx.guys.met("ruchie"), ctx.guys.met("ganz"), ${D}.start("ruchie"), true)`); await t.frames(10); t.check("the pot is in her hands", await g(`!!${D}.J.prop && ${D}.S.job.to === "ganz"`)); await put("ganz"); await t.frames(20); await t.tap(0); await talk(`!${D}.S.job && !ctx.dialogOpen`); await t.frames(20); t.check("Mrs. Ganz has it, and Ruchie owes her", await g(`ctx.guys.owes("ruchie") && !${D}.J.prop`)); await talk(`!ctx.dialogOpen`);
      await g(`(${D}.start("ganz"), ${D}.S.job.full = 0.03, true)`); await put("shimon"); await t.frames(20); await t.tap(0); await talk(`!${D}.S.job && !ctx.dialogOpen`); t.check("an empty plate isn't a favor", await g(`!ctx.guys.owes("ganz")`));
      const lose = await g(`(() => { ${D}.start("ganz"); return ${D}.S.job.full; })()`); const h = await g(`ctx.foot.pos.z`); await t.page.keyboard.down("ArrowUp"); await t.frames(40); const slow = await g(`${D}.S.job.full`); await t.page.keyboard.down("ShiftLeft"); await t.frames(120); await t.page.keyboard.up("ShiftLeft"); await t.page.keyboard.up("ArrowUp"); const fast = await g(`${D}.S.job.full`); t.check(`walking keeps it, running spills it (${lose} → ${(+slow).toFixed(2)} → ${(+fast).toFixed(2)})`, slow > 0.97 && fast < slow, `z ${h} → ${await g(`ctx.foot.pos.z`)}`); await g(`(${D}.S.job = null, true)`); await t.frames(5);
    });
    await step("post", async () => {
      const stand = async right => { await put("avi"); await g(`(${D}.start("avi"), true)`); for (let n = 0; n < 4; n++) { await t.until(`__lulu3d.${D}.J.post && __lulu3d.${D}.J.post.here`, "somebody comes", 40000); const yes = await g(`${D}.J.post.d.yes`); await t.tap(0); if (!n && right) { await t.frames(20); await t.shot("guys-gate"); } await talk(`!${D}.J.post || !${D}.J.post.here || !${D}.J.post.d`, re((yes === right) ? /Go ahead/ : /Sorry/)); } await talk(`!${D}.J.post && !ctx.dialogOpen`); await t.frames(20); await talk(`!ctx.dialogOpen`); };
      await stand(false); t.check("the plumber got in: that isn't a favor", await g(`!ctx.guys.owes("avi")`)); await stand(true); t.check("the gate stood: Avi owes her", await g(`ctx.guys.owes("avi")`));
    });
    t.check("no coins for any of it", await coins() === c0, `${c0} → ${await coins()}`);
  },
};
