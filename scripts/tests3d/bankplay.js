// 🎭 THE BANK JOB, PLAYED (features/heist/play.js + guests.js + vault.js), the careful way, start to finish, as a player does it:
//   she looks around on a visit (a number of the dial each) → "get ready first" → pulls up out front, gets out, walks in (no cutscene) → a long
//   question, a customer sent ahead, a balloon under the camera → the dial, the door while the guard snores → two bags → walks out: nobody
//   knows yet, no chase → far enough: paid by heist/rules.js, on file, the warrant. She is in the picture the whole time. A reload halfway is sane.
const lib = require("../lib/bankplay.js");
module.exports = {
  name: "bankplay", viewport: { width: 390, height: 844 }, hasTouch: true, query: "&enable=town,law,heist,foot,interiors",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    const g = t.game, B = lib(t), V = `ctx.heist.debug.play`, p = `${V}.p`, until = (c, l, ms = 60000) => t.until(`(ctx => ${c})(__lulu3d.ctx)`, l, ms), coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    await B.run(); await B.town("lakewood"); await B.car();
    await t.L(`import("./js/core/ctx.js").then(m => { window.__ev = []; for (const n of ["heist:job", "heist:inside", "heist:step", "heist:look", "cop:chase"]) m.on(n, e => __ev.push([n, e])); })`);
    await g(`(${V}.K.know = {}, ${V}.K.guest = "", ${V}.PL.force = { guest: "" }, true)`);
    // ── 1. an ordinary visit: she looks at things ──
    if (!await B.inside()) return; await t.frames(5);
    for (const [id, what] of [["founder", "founder"], ["guard", "guard"], ["bkCam", "camera"], ["bkBack", "back"]]) { t.check(`👀 ${what}: a look`, !await B.use(id)); await B.talk(); }
    const known = () => g(`ctx.heist.debug.play.K.know.lakewood.got.reduce((a, b) => a + b, 0)`);
    t.check("the founder and the guard's sleep talk each tell her a number of the dial", await known() === 2);
    await B.use("vault"); const seen = await B.talk(/Get ready first/, /Me\. I'll park/);
    t.check("🔍 the vault: the third number, then NOW or LATER (no list of stars and multipliers)", await known() === 3 && seen.some(x => /Do it now/.test(x) || /Get ready first/.test(x)) && !seen.some(x => /★|×/.test(x)), seen.slice(-4).join(" / ").slice(0, 200));
    t.check("the job is on, for this bank", await g(`!!ctx.heist.plan && ctx.heist.plan.town === "lakewood"`));
    t.check("…and doesn't start while she's still standing in there", await g(`!ctx.heist.job`));
    await g(`(window.__interiors.room.leave(), true)`); await until(`ctx.state === "footRun"`, "out on the street");
    // ── 2. she pulls up out front: she gets out herself, nothing plays by itself ──
    await g(`(ctx.foot.end("test"), true)`); await t.frames(3); if (await B.state() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
    await B.car(9); await until(`ctx.state === "footRun"`, "she stops out front and gets out", 12000);
    t.check("no cutscene state any more", !(await t.L(`import("./js/core/ctx.js").then(m => (m.STATES || m.states || {}).heistJob)`)));
    await until(`ctx.foot.phase === "walk"`, "on her feet", 15000); await B.inside(); await until(`!!${p}`, "the job starts as she walks in");
    t.check("🎭 it's hers to play: the room, Lulu in it, the eye on the HUD", await g(`ctx.state === "interior" && !!window.__interiors.room.lulu.obj.visible && !!document.querySelector(".bj svg")`));
    t.check("no child is in the bank", await g(`!window.__interiors.room.people.some(q => /kid|child|baby/i.test(q.id + " " + (q.p.obj.userData.personKey || "")))`));
    await t.frames(100);
    // ── 3. everybody gets something to look at ──
    await B.use("jTeller"); await B.talk(/very long question/); await t.frames(20);
    t.check("❓ the teller goes to look it up: her eyes are off the room", await g(`${V}.watchers(${p}).find(w => w.id === "teller").busy`));
    await B.use("jBalloon"); await t.frames(30); await B.use("jCam"); await until(`${p}.camera`, "🎈 the balloon under the camera", 9000);
    await B.use("j_line0"); await B.talk(); await t.frames(10); t.check("🙂 the lady in line goes ahead: busy", await g(`${V}.watchers(${p}).find(w => w.id === "line0").busy`));
    // ── 4. the vault by hand ──
    await B.use("jDial"); await t.frames(10); t.check("🔓 at the dial she stands at the door, hand on it, her numbers marked", await g(`${p}.act === "dial" && window.__interiors.room.lulu.obj.position.z < -3 && window.__interiors.room.data.fit.marks.length === 3`));
    // (turned with the stick, really: one number)
    const at0 = await g(`${p}.dial.at`); await t.stick(1, 0); await t.frames(10); await t.stick(0, 0); await t.frames(12); const at1 = await g(`${p}.dial.at`);
    t.check(`the stick turns it (${at0.toFixed(1)} → ${at1.toFixed(1)}), and it rests on a number`, at1 > at0 + 0.9 && Math.abs(at1 - Math.round(at1)) < 0.15);
    // (is her head in the picture? asked all through the pull and as the door stands open, on a phone held upright)
    await g(`(() => { const r = window.__interiors.room, P = ${p}, F = window.__inPic = { n: 0, out: 0, worst: 0 }; const T = setInterval(() => { if (!${p} || r.disposed) return clearInterval(T); if (!(P.act === "pull" && P.door.pull > 0.1 || P.open && P.film.on && P.film.w > 0.95)) return; const o = r.lulu.obj.position, c = r.set.camera; c.updateMatrixWorld(true); const v = o.clone(); v.y += 1.35; v.project(c); F.n++; const x = Math.max(Math.abs(v.x), Math.abs(v.y)); F.worst = Math.max(F.worst, x); if (x > 0.95 || v.z > 1) F.out++; }, 25); return true; })()`);
    await B.test(true); await until(`${p}.dial.found === 3`, "three clunks", 60000); await until(`${p}.open`, "💪 the door, pulled while he snores", 60000);
    await t.frames(30); const pic = await g(`window.__inPic`); t.check(`🎥 she's in the picture the whole time at the door (${pic.n} looks, farthest ${pic.worst.toFixed(2)} of the way to the edge)`, pic.n > 5 && pic.out === 0, JSON.stringify(pic));
    t.check("he slept through it", await g(`!${p}.guard.up && ${p}.guard.sleep > 0.8`));
    for (const n of [1, 2]) { await t.frames(12); await B.use("jTake"); await until(`${p}.bags === ${n}`, `💰 bag ${n}`, 8000); }
    t.check("two bags: she's slower, and people can see them", await g(`window.__interiors.room.def.walkSpeed < 2.4 && ${p}.hands.length === 2`));
    const s = await B.see(); t.check(`nobody has pressed anything (the eye: ${s.eye})`, !s.pressed && s.eye < 0.7, JSON.stringify(s)); console.log("   played", s.t, "s of the bank's own clock");
    // ── 5. out, walking ──
    await B.go(-5, 2.8); await t.frames(80); const c0 = await coins(); await g(`(window.__interiors.room.leave(), true)`); await until(`ctx.state === "footRun"`, "out of the front door"); await t.frames(6);
    const job = await g(`ctx.heist.job && { ph: ctx.heist.job.phase, bags: ctx.heist.job.bags, plan: ctx.heist.job.plan.id }`);
    t.check("😌 nobody knows yet: no star, no chase; two bags = the classic take", !!job && job.ph === "quiet" && job.bags === 2 && job.plan === "classic" && await g(`!ctx.law.chasing && !ctx.foot.chasing`), JSON.stringify(job));
    await t.frames(20); t.check("the line says where to", /To the car/.test(await t.L(`(document.querySelector(".heist-chip.on") || {}).textContent || ""`)));
    // she drives off
    await g(`(ctx.foot.end("test"), true)`); await t.frames(3); if (await B.state() !== "playing") await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(() => { const sp = ctx.town.spot("bank"), c = ctx.car; c.place(sp.x + sp.ux * 210, sp.z + sp.uz * 210, 0); return true; })()`); await until(`!ctx.heist.job`, "far enough: the job's done", 9000);
    const got = await coins() - c0, want = await t.L(`import("./js/features/heist/rules.js").then(async R => { const D = await import("./js/features/heist/data.js"); return R.takeOf("lakewood", D.PLANS.find(x => x.id === "classic"), 0, 1); })`);
    t.check(`💰 paid by the one book (heist/rules.js): ${got} = ${want}`, got === want);
    t.check("…on file, with the warrant", await g(`ctx.heist.store.onFile === ${got} && ctx.law.warrants.some(w => /BANK HEIST/.test(w))`));
    const facts = (await t.L(`window.__ev.filter(e => e[0] === "heist:inside").map(e => e[1])`))[0]; t.check("📁 the facts go out once (heist:inside), for whoever keeps a file", !!facts && facts.bags === 2 && facts.stars === 0 && facts.exit === "front" && facts.town === "lakewood", JSON.stringify(facts));
    t.check("they changed the numbers", await g(`!ctx.heist.debug.play.K.know.lakewood`));
    // ── 6. again, straight away: no wall, a worse idea ──
    t.check("a second job the same day may be tried (no counter says no)", await g(`ctx.heist.planHeist("lakewood", "classic")`)); await g(`(ctx.heist.debug.dropPlan(), true)`);
    const full = await t.L(`import("./js/features/heist/playrules.js").then(async R => R.fullOf((await import("./js/features/heist/job.js")).bankHeat()))`); t.check(`…but the vault is not full any more (${full.toFixed(2)})`, full < 0.85 && full > 0.3);
    // ── 7. a reload in the middle ──
    await g(`(${V}.K.mid = { town: "lakewood", at: Date.now() }, true)`); await B.run(); await t.frames(10); t.check("🔄 a reload in the middle: no job, no bags, nothing paid", await g(`!ctx.heist.job && !${p} && !${V}.K.mid`));
  },
};
