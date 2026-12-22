// 🪧 BUILDING AGAINST SOMEBODY'S IDEA + A TOWN THAT NEVER FILLS UP (features/bigidea — ci/bigidea, roadmap 88):
//   • his page and his corner both offer it: ready sentences across from it, one tap and it's hers to change, DO IT
//   • her garden stands in the street; he fights it; people cross over: each beat it takes some off his, till he gives up
//   • then hers has done its job (a shop would go on); another PLAYER's idea is never touched by hers
//   • npcs hold back: a quiet town hears a new idea sooner, a busy one later, a full one not at all · --shots
const Q = "&enable=atmos,town,foot,homes,phone,clothes,cityhall,careers,react,bigidea,shops,storefronts";
module.exports = {
  name: "bigideaagainst", viewport: { width: 390, height: 844 }, hasTouch: true, query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c), B = "ctx.bigidea.debug", E = B + ".E", S = B + ".S", shots = process.argv.includes("--shots");
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), tap = sel => g(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`), txt = () => g(`(document.querySelector(".bi-card") || {}).innerText || ""`);
    const pics = async name => { if (!shots) return; for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); await t.shot(name + "-" + w); } await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4); };
    await t.until(`__lulu3d.state === "title"`, "title", 90000); await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000);
    if (await g(`!(ctx.town.active && ctx.town.id === "midwood")`)) await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 20000);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
    const his = i => g(`(() => { ${S}.runs = []; const r = ${E}.othersBegin("midwood", "landlords", ctx.bigidea.ideas.clean(${JSON.stringify(i)})); return r ? r.id : ""; })()`);

    // ── from his page ──
    const id = await his({ do: "open", what: "kugelcounter", where: "mw_j", how: "own", seed: 5 }), c0 = await coins();
    await g(`(ctx.bigidea.open({ run: ${JSON.stringify(id)} }), true)`); await t.frames(6); await pics("page");
    t.check("his page offers it", await tap("#biRival")); await t.frames(6); const list = await txt(); await pics("rivals");
    t.check("two or three things that could go up across from it, with a price", (await g(`document.querySelectorAll(".bi-c").length`)) >= 2 && /coins/.test(list), list);
    t.check("the list goes back to him", await tap("#biBack") && await g(`!!document.querySelector("#biRival")`)); await tap("#biRival"); await t.frames(3);
    await g(`([...document.querySelectorAll(".bi-c")].find(b => /garden|stand|tent/i.test(b.innerText)).click(), true)`); await t.frames(6);
    const say = await g(`document.querySelector(".bi-say").textContent`); t.check("it's a sentence of hers now", /^I'm going to put up .* on Avenue J .*just to annoy Mendel Brick\.$/.test(say), say); await pics("sentence");
    await tap("#biGo"); await t.frames(6); t.check("up it goes, on her coins", await g(`ctx.bigidea.going().length === 1 && ${E}.against(${JSON.stringify(id)}).length === 1`) && (await coins()) < c0); await tap("#biOk"); await t.frames(3);
    t.check("he's the first to fight it", await g(`${E}.against(${JSON.stringify(id)})[0].fights[0].who === "landlords"`));

    // ── in the street ──
    await g(`(() => { ${S}.runs = ${S}.runs.filter(r => r.by); const I = ctx.bigidea.ideas; for (const w of ["garden"]) { const r = ${E}.begin(I.clean({ do: "put", what: w, where: "mw_j", how: "own", seed: 9, opts: { vs: ${JSON.stringify(id)}, vb: "landlords" } })); r.st = "stands"; r.fights.forEach(f => f.left = 0); r.b = 5; } return true; })()`);
    const look = async (what, name) => { await g(`(ctx.bigidea.debug.E.S.runs.find(r => !r.by).idea.what = "${what}", ${B}.ST.ST.scenes.forEach(A => A.key = "x"), true)`); await t.until(`(() => { const D = __lulu3d.ctx.bigidea.debug, r = D.S.runs.find(x => !x.by); return D.SG.sites.some(s => s.run === r.id); })()`, "her board", 9000);
      await g(`(() => { const D = ${B}, r = D.S.runs.find(x => !x.by), s = D.SG.sites.find(s => s.run === r.id), F = ctx.foot.debug.F, ux = -s.nz, uz = s.nx, x = s.x - s.nx * 0.6 + ux * -9.4, z = s.z - s.nz * 0.6 + uz * -9.4; F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); const px = s.x + ux * -5.6 - s.nx * 1.6, pz = s.z + uz * -5.6 - s.nz * 1.6, yaw = Math.atan2(px - x, pz - z); F.h = yaw; ctx.cam.free.reset(yaw, 0.35); return true; })()`);
      const ok = await t.until(`__lulu3d.ctx.bigidea.debug.ST.ST.scenes.some(A => A.S.props.includes("${what}"))`, name, 9000); if (shots) { await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(70); await t.shot("street-" + what); await t.page.setViewportSize({ width: 390, height: 844 }); } return ok; };
    t.check("her garden, her stand, her tent: each really stands there", (await look("garden", "the garden")) && (await look("stand", "the stand")) && (await look("quiet", "the tent"))); await look("garden", "the garden again");

    // ── people cross the street ──
    const step = () => g(`(${E}.beatRun(${E}.runOf(${JSON.stringify(id)})), ${E}.runOf(${JSON.stringify(id)}).up)`);
    await g(`(() => { const r = ${E}.runOf(${JSON.stringify(id)}); r.st = "stands"; r.up = 30; r.fights.forEach(f => f.left = 0); return true; })()`);
    const u1 = await step(), u2 = await step(); t.check("each beat hers takes people from his", u1 < 30 && u2 < u1, `${u1}, ${u2}`); for (let k = 0; k < 12 && await g(`${E}.runOf(${JSON.stringify(id)}).st === "stands"`); k++) await step();
    t.check("he gives it up; her garden has done its job", await g(`${E}.runOf(${JSON.stringify(id)}).st === "fell" && !${S}.runs.some(r => !r.by && ${E}.ON(r)) && ${S}.news.some(n => /did its job/.test(n.text))`), await g(`JSON.stringify(${S}.runs.map(r => [r.by || "her", r.st, r.up]))`));

    // ── another player's own thing ──
    await g(`(() => { const I = ctx.bigidea.ideas, i = I.clean({ do: "ban", what: "horns", where: "midwood", how: "own", seed: 4 }), r = Object.assign(I.start(i, {}, 0, "iabcdefg1"), { by: "player", foreign: 1, name: "Latke Legend", town: "midwood", i0: i, w: [0, 0, 0, 0, 0], yes: 1, no: 0 }); ${S}.runs = []; ${E}.GUESTS.list = [r]; window.__g = JSON.stringify(r); window.__m = ${E}.begin(ctx.bigidea.debug.SC.rivalsOf(r)[0]); return true; })()`);
    await g(`(${E}.beatRun(window.__m), ${E}.calmBeat(), true)`); t.check("a player's idea isn't touched by hers, not by a hair", await g(`!!window.__m && JSON.stringify(${E}.GUESTS.list[0]) === window.__g`));

    // ── a town that never fills up ──
    await g(`(${E}.GUESTS.list = [], ${S}.runs = [], true)`); const slow = [];
    for (let k = 0; k < 6; k++) { slow.push(await g(`${E}.othersIn("midwood")`)); await g(`(() => { const I = ctx.bigidea.ideas, i = I.clean({ do: "ban", what: Object.keys(I.WHAT).filter(w => I.WHAT[w].kind === "habit")[${k}], where: "midwood", how: "own", seed: ${k + 3} }); ${S}.runs.push(Object.assign(I.start(i, {}, 0, "ibusy${k}aa"), { town: "midwood", w: [0, 0, 0, 0, 0], i0: i, a: [], c: [] })); return true; })()`); }
    t.check(`the busier the town, the longer till somebody else has an idea: ${slow.join(", ")}`, slow.every((x, k) => !k || x > slow[k - 1] || !isFinite(x)) && slow[0] < 2700 && !isFinite(slow[4]), slow.join());
    t.check("…and in a full one nobody starts anything", await g(`(() => { const n = ${S}.runs.length; ${S}.others = 1e9; ${E}.tick(0.01); return ${S}.runs.length === n; })()`));
  },
};
