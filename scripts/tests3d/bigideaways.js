// 🚪 THE BIG IDEA, WAYS IN (features/bigidea/ways.js + other people's ideas — ci/bigidea, roadmap 88 step 2):
//   • the pad on the mayor's desk in Borough Hall opens the sentence "by order of the mayor", mayor or not
//   • a FOR LEASE front: ✋ → open what, right here; people she knows ask for something: their wish is in the sentence
//   • the verbs come in handfuls that fit who she is: a rule for a mayor, money for somebody rich, people for a nobody
//   • somebody else has an idea: his sign, him beside it, ✋ → back him or fight him; it falls, or stands and runs out by itself;
//     it never costs her a coin she didn't choose to give, and never pays her one
//   • the Don remembers · nothing with ?bigidea=0's switch, nothing on Shabbos · --shots
const Q = "&enable=atmos,town,foot,homes,phone,clothes,cityhall,careers,power,react,bigidea,shops,storefronts,places,interiors";
module.exports = {
  name: "bigideaways",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c), B = "ctx.bigidea.debug", E = B + ".E", S = B + ".S", shots = process.argv.includes("--shots");
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const say = () => g(`(document.querySelector(".bi-say") || {}).textContent || ""`), tap = sel => g(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`), pickOpt = async re => { for (let k = 0; k < 30; k++) { const r = await t.L(`(() => { const L = [...document.querySelectorAll("#dialog .opt")], b = L.find(b => ${re}.test(b.textContent)); if (!b) return L.length ? "none" : "wait"; if (getComputedStyle(b).visibility === "hidden") return "typing"; b.click(); return "ok"; })()`); if (r === "ok") return true; if (r === "none") return false; if (r === "wait") await t.tap(0); await t.frames(6); } return false; };
    const drain = async () => { for (let k = 0; k < 20 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); } };
    const pics = async name => { if (!shots) return; for (const [w, h] of [[390, 844], [844, 390], [1920, 1080]]) { await t.page.setViewportSize({ width: w, height: h }); await g(`(document.body.classList.toggle("tv", ${w} > 1500), true)`); await t.frames(8); await t.shot(`${name}-${w}`); } await g(`(document.body.classList.remove("tv"), true)`); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4); };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000);
    if (await g(`!(ctx.town.active && ctx.town.id === "midwood")`)) await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 20000);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);

    // ── the verbs, by who she is ──
    const first = async w => { await g(`(${E}.FORCE.world = ${JSON.stringify(w)}, ctx.bigidea.open(), true)`); await t.frames(5); await tap("#biW_do"); await t.frames(4); const r = await g(`document.querySelector(".bi-ask").textContent + " · " + document.querySelectorAll(".bi-c").length`); if (w.mayor) await pics("do-mayor"); await tap("#biBack"); await t.frames(3); await tap("#biClose"); await t.frames(3); return r; };
    const F = [await first({}), await first({ rung: 4 }), await first({ mayor: "midwood" })];
    t.check("the first handful of cards fits who she is", /people going/.test(F[0]) && /money/.test(F[1]) && /rule/.test(F[2]), F.join(" | "));
    await g(`(${E}.FORCE.world = null, true)`);

    // ── somebody asks ──
    await g(`(ctx.react.debug.offer("big_bench"), true)`); await t.frames(10);
    if (await g(`!!ctx.react.waiting`)) {
      await t.frames(80); if (shots) await t.shot("asks"); const q = g(`(ctx.react.debug.run("big_bench"), true)`); await q; await t.until(`__lulu3d.ctx.dialogOpen`, "he asks", 6000); await t.frames(10); await pics("asks-talk");
      t.check("Mr. Pincus asks for a guard for his bench", await pickOpt("/do something/")); await t.frames(6); await drain();
      t.check("…and the sentence opens with his wish in it", await t.until(`__lulu3d.ctx.bigidea.debug.SC.V.open && /guard the bench everybody argues about on Avenue J/.test((document.querySelector(".bi-say") || {}).textContent || "")`, "the sentence", 9000), await say()); await tap("#biClose"); await t.frames(4);
    } else t.check("somebody could walk up to her", false, "no clear spot");

    // ── an empty store ──
    const id = await g(`(() => { for (const f of ctx.storefronts.debug.F.list) if (f.door && ctx.storefronts.stateOf(f.id) === "gone" && ${B}.WY.whereNow(f.door)) return f.id; return ""; })()`);
    if (id) {
      await g(`(() => { const f = ctx.storefronts.debug.F.list.find(x => x.id === ${JSON.stringify(id)}); return ctx.storefronts.debug.act ? ctx.storefronts.debug.act(f) : import("./js/features/storefronts/index.js").then(m => m.LEASE_ACT.some(fn => fn(f))); })()`); await t.frames(6);
      t.check("an empty store: open something, on this street", /^I'm going to open /.test(await say()), await say()); await tap("#biClose"); await t.frames(4);
    }

    // ── the mayor's pad ──
    await g(`(ctx.cityhall.debug.force.mayorOut = false, ctx.cityhall.debug.force.hour = 9, true)`); await g(`ctx.cityhall.enter()`);
    if (await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "inside Borough Hall", 60000)) {
      await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "bigidea"); if (!h) return false; r.lulu.obj.position.set(h.x, 0, h.z); r.lulu.obj.rotation.y = Math.PI; r.use(h); return true; })()`); await t.until(`__lulu3d.ctx.dialogOpen`, "the pad", 6000); await t.frames(20); await pics("pad");
      t.check("the pad on his desk", await pickOpt("/Fill it in/")); await t.until(`__lulu3d.ctx.bigidea.debug.SC.V.open && /by order of the mayor/.test((document.querySelector(".bi-say") || {}).textContent || "")`, "the sentence", 9000);
      t.check("…by order of the mayor, who hasn't heard about it yet", /by order of the mayor, who hasn't heard about it yet/.test(await say()), await say());
      await tap("#biClose"); await t.frames(6); t.check("back in the room, not paused", await g(`!ctx.paused && L3.state === "interior"`));
      await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "back outside", 30000);
    }

    // ── somebody else's idea ──
    await g(`(${S}.runs = [], true)`); const c0 = await coins();
    const mk = (who, i) => g(`(() => { const r = ${E}.othersBegin("midwood", "${who}", ctx.bigidea.ideas.clean(${JSON.stringify(i)})); return r ? r.id : ""; })()`);
    const o1 = await mk("landlords", { do: "raise", what: "rents", where: "midwood", how: "own", seed: 5 });
    t.check("Mendel Brick wants the rents up: his idea, not hers", !!o1 && await g(`${S}.runs[0].by === "landlords" && ctx.bigidea.going().length === 0 && ${E}.needsHer() === 0 && ${E}.theirs("midwood").length === 1`));
    await t.until(`__lulu3d.ctx.bigidea.debug.SG.sites.length > 0`, "his sign", 8000);
    t.check("his sign asks", /RAISE THE RENTS\?/.test(await g(`${B}.SG.sites[0].lines[0]`)) && /MENDEL BRICK/.test(await g(`${B}.SG.sites[0].lines[1]`)));
    await g(`(() => { const s = ${B}.SG.sites[0], F = ctx.foot.debug.F, x = s.x + s.nx * 3 , z = s.z + s.nz * 3; F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); const yaw = Math.atan2(s.x - x, s.z - z); F.h = yaw; ctx.cam.free.reset(yaw, 0.6); return true; })()`);
    await t.until(`__lulu3d.ctx.bigidea.debug.ST.ST.scenes.length > 0`, "him beside it", 8000); await t.frames(120); if (shots) await t.shot("theirs");
    t.check("✋ him", /TALK TO MENDEL BRICK/.test(await g(`(() => { const s = ${B}.ST.spotForTest; return s.pos() ? s.label() : ""; })()`)));
    await g(`(${E}.FORCE.roll = 0, ${B}.ST.spotForTest.act(), true)`); await t.until(`__lulu3d.ctx.dialogOpen`, "he asks", 5000); await t.frames(10); for (let k = 0; k < 14 && !(await opts()).length; k++) { await t.tap(0); await t.frames(3); } await pics("theirs-talk");
    await t.frames(90); const u0 = await g(`${S}.runs[0].up`); t.check("sign against him", await pickOpt("/petition/")); await t.frames(6); await drain(); t.check("…it moves", await g(`${S}.runs[0].up`) < u0, `${u0} → ${await g(`${S}.runs[0].up`)}`);
    await g(`(ctx.bigidea.open({ run: ${JSON.stringify(o1)} }), true)`); await t.frames(8); t.check("the same on her phone: his face, hers to back or to fight", await g(`document.querySelectorAll("[data-side]").length >= 4`), await g(`(document.querySelector(".bi-card") || {}).innerText`)); await pics("theirs-page");
    await g(`(${S}.runs[0].up = 20, true)`); await tap("#biA_drop"); await t.frames(4); const c1 = await coins(); t.check("paid to drop it: gone, and only what she chose to pay", await g(`${S}.runs[0].st === "fell"`) && c1 < c0 && c0 - c1 <= 400, `${c0} → ${c1}`); await tap("#biOk"); await t.frames(3);
    await g(`(${E}.FORCE.roll = undefined, true)`); await g(`(${S}.runs = [], true)`); await mk("shops", { do: "open", what: "pickleshop", where: "mw_j", how: "own", seed: 5 });
    await g(`(() => { const r = ${S}.runs[0]; r.st = "stands"; r.fights.forEach(f => f.left = 0); r.age = 1; return true; })()`); const c2 = await coins(); await g(`(${E}.calmBeat(), ${E}.calmBeat(), true)`);
    t.check("his shop stands: it costs her nothing and pays her nothing", (await coins()) === c2 && await g(`${S}.runs[0].st === "stands"`));
    await g(`(${S}.runs[0].age = 30, ${E}.calmBeat(), true)`); t.check("…and it runs out by itself", await g(`${S}.runs[0].st === "over"`));
    let n = 0; for (let k = 0; k < 6; k++) { await g(`(${S}.runs = [], ${S}.next += 3, true)`); if (await g(`(() => { const r = ${E}.othersBegin("midwood"); return !!r && ctx.bigidea.ideas.check(r.idea) === "" && !["kids", "ima", "grump"].includes(r.by) && ${E}.can(r.idea); })()`)) n++; }
    t.check(`people have ideas of their own (${n} of 6 mornings)`, n >= 5);

    // ── an idea of hers against his ──
    await g(`(${S}.runs = [], true)`); const o2 = await mk("landlords", { do: "raise", what: "rents", where: "midwood", how: "own", seed: 6 });
    await g(`(ctx.bigidea.open({ run: ${JSON.stringify(o2)} }), true)`); await t.frames(6); await tap("#biA_vs"); await t.frames(6); const v0 = await say(); await pics("against");
    t.check("an idea against his: the sentence opens with the opposite in it", /(cut|freeze) the rents in Midwood/.test(v0) && await g(`/Your answer to Mendel Brick/.test((document.querySelector(".bi-vs") || {}).textContent || "")`), v0); await tap("#biDice"); await t.frames(5); const v1 = await say(); t.check("🎲 another one against it", v1 !== v0 && /the rents/.test(v1), v1);
    await tap("#biGo"); await t.frames(5); await tap("#biOk"); await t.frames(4); const mine = `${S}.runs.find(r => !r.by)`; t.check("hers is up against his", await g(`${mine}.idea.opts.vs === ${JSON.stringify(o2)} && !!${E}.foeOf(${E}.runOf(${JSON.stringify(o2)})) && ${E}.countersOf(${E}.runOf(${JSON.stringify(o2)})).length === 0`));
    await g(`(() => { const r = ${E}.runOf(${JSON.stringify(o2)}), m = ${mine}; m.st = "stands"; m.fights.forEach(f => f.left = 0); r.st = "stands"; r.up = 40; r.fights.forEach(f => f.left = 0); for (let k = 0; k < 3; k++) ${E}.beatRun(r); return true; })()`); t.check("hers stands: his gives up after a while, even when it stood", await g(`(${E}.runOf(${JSON.stringify(o2)}) || { st: "fell" }).st === "fell" && ${mine}.st === "stands"`));
    await g(`(${S}.runs = [], true)`); const q0 = await g(`${E}.othersEvery("midwood")`); for (const [w, s] of [["horns", 3], ["pigeons", 4]]) await g(`(${E}.begin(ctx.bigidea.ideas.clean({ do: "ban", what: ${JSON.stringify(w)}, where: "midwood", how: "own", seed: ${s} })), true)`); t.check("the more that's going on, the longer till somebody has another one", await g(`${E}.othersEvery("midwood") > ${q0} * 2`), await g(`${E}.othersEvery("midwood")`));
    let r2 = 0; for (let k = 0; k < 24 && !r2; k++) { await g(`(${S}.runs = ${S}.runs.filter(r => !r.by), ${S}.others = 1e9, ctx.dialogOpen || ${E}.tick(0.1), true)`); r2 = await g(`${S}.runs.filter(r => r.by && r.idea.opts.vs).length`); } t.check("now and then it's somebody with an idea against HERS", r2 === 1 && await g(`(() => { const r = ${S}.runs.find(x => x.by), h = ${E}.runOf(r.idea.opts.vs); return ctx.bigidea.ideas.against(r.idea, h.idea) && !["kids", "ima", "mayor"].includes(r.by); })()`));

    // ── the Don ──
    await g(`(${S}.runs = [], ${S}.don = 1, true)`); t.check("the Don remembers he helped", await g(`ctx.react.ROWS.find(r => r.id === "big_don").when({}) === true`));
    await t.L(`import("./js/core/ctx.js").then(m => (m.emit("react:choice", { id: "big_don", key: "pay" }), true))`); t.check("…until she pays for the cake", await g(`${S}.don === 0`));
    t.check("the clock starts one by itself, off a run or not", await g(`(() => { ${S}.runs = []; ${S}.others = 1e9; const p = ctx.paused; ${E}.tick(0.1); return ${S}.others === 0 && ${S}.runs.length <= 1; })()`));
  },
};
