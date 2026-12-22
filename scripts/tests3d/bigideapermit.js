// 🟥 NO PERMIT (features/bigidea/permit.js — ci/bigidea, roadmap 88): the law's side of a building nobody asked about.
//   • the chip on the sentence screen, the price, the warning • the red paper: up from the first beat, the same for features/works
//   • the talk at the fence: carry on after dark (heard = Courtroom 2B, once), buy the permit late (it's legal, the paper's gone)
//   • lost with the paper on it: the town's, when features/works can show that; else taken down · --shots
const Q = "&enable=works,town,atmos,foot,homes,phone,clothes,cityhall,careers,react,bigidea,places,interiors";
module.exports = {
  name: "bigideapermit", viewport: { width: 390, height: 844 }, hasTouch: true, query: Q,
  save2d: { totalCoins: 40000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c), B = "ctx.bigidea.debug", E = B + ".E", S = B + ".S", shots = process.argv.includes("--shots");
    const tap = sel => g(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`), txt = sel => g(`(document.querySelector("${sel}") || {}).innerText || ""`), coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const pics = async name => { if (!shots) return; for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); await t.shot(name + "-" + w); } await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4); };
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
    const pick = async re => { for (let k = 0; k < 40; k++) { if (await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return false; if (getComputedStyle(b).visibility === "hidden") return false; b.click(); return true; })()`)) return true; await t.tap(0); await t.frames(3); } return false; };
    const drain = async () => { for (let k = 0; k < 24 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); } };
    await t.until(`__lulu3d.state === "title"`, "title", 90000); await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await g(`(window.__papers = [], ctx.works.paper = (site, p) => window.__papers.push(p && Object.assign({ site }, p)), window.__lost = [], window.__lose = ctx.works.lose, ctx.works.lose = (k, w) => (window.__lost.push(w), window.__lose(k, w)), true)`);

    // ── the chip ──
    await g(`ctx.bigidea.open({ idea: ctx.bigidea.ideas.clean({ do: "build", what: "spinner", where: "coney:extra", how: "own", seed: 4 }) })`); await t.frames(6); const p0 = await txt(".bi-facts");
    t.check("a building has a chip for its permit", /With a permit/.test(await txt("#biC_permit"))); await tap("#biC_permit"); await t.frames(4);
    t.check("no permit: it's in the sentence, it costs less, and it says who'll come", /and no permit\.$/.test(await txt(".bi-say")) && (await txt(".bi-facts")) !== p0 && /red paper/.test(await txt(".bi-risk")), [await txt(".bi-say"), await txt(".bi-risk")].join(" | ")); await pics("chip");
    await tap("#biC_permit"); t.check("…or one her cousin printed", /a permit my cousin printed\.$/.test(await txt(".bi-say"))); await tap("#biC_permit"); await tap("#biC_permit"); await t.frames(3);
    await tap("#biGo"); await t.frames(4); await tap("#biOk"); await t.frames(3); const r = `${S}.runs[0]`;
    t.check("it's going up", await g(`!!${r} && ${r}.site != null && ${r}.idea.opts.permit === "none"`));

    // ── the red paper ──
    await g(`(${E}.beatRun(${r}), true)`); t.check("the inspector tapes a red paper to it at once; features/works is told", await g(`(() => { const p = window.__papers.at(-1); return p && p.who === "inspector" && p.site === ${r}.site && !p.night; })()`), await g(`JSON.stringify(window.__papers)`));
    const talk = async () => { await g(`(ctx.bigidea.paper(${r}.site), true)`); await t.until(`__lulu3d.ctx.dialogOpen`, "the inspector", 5000); for (let k = 0; k < 14 && !(await opts()).length; k++) { await t.tap(0); await t.frames(3); } };
    await g(`(${E}.FORCE.roll = 0, true)`); await talk(); const O = (await opts()).join(" | "); t.check("at the fence: the permit, an envelope, a talk, after dark, a lean", /Buy the permit now/.test(O) && /Pay/.test(O) && /Talk/.test(O) && /after dark/.test(O) && /Lean/.test(O) && !/undefined/.test(O), O); await pics("fence");
    t.check("carry on after dark", await pick("/after dark/")); await t.frames(6); await drain(); t.check("the paper's still up and the crew's at it", await g(`window.__papers.at(-1).night === 1`)); 
    await g(`(${E}.beatRun(${r}), true)`); t.check("in the morning they've stopped again", await g(`(p => !p || !p.night)(window.__papers.at(-1))`));
    await g(`(${E}.FORCE.roll = 0.999, ${r}.fights.find(f => f.who === "inspector").left = 3, ${E}.answerFight(${r}, "inspector", "night"), true)`);
    t.check("somebody heard: 2B wants a word, once", await g(`${S}.court.length === 1 && ${S}.court[0].kind === "night" && ctx.civic.courts.debug ? true : ${S}.court.length === 1`)); await g(`(${E}.answerFight(${r}, "inspector", "night"), true)`); t.check("…not twice for one building", await g(`${S}.court.length === 1`));
    const c0 = await coins(), f = await g(`(${B}.CT.rule(${S}.court[0].id, false))`); t.check("the judge fines her, never more than she has", f.n > 0 && f.n <= 400 && (await coins()) === c0 - f.n && await g(`${S}.court.length === 0`), JSON.stringify(f));
    await g(`(${E}.FORCE.roll = undefined, true)`); await talk(); const c1 = await coins(); t.check("buy the permit now", await pick("/Buy the permit/")); await t.frames(6); await drain();
    t.check("it's legal, the paper's gone, it cost her", await g(`!${r}.idea.opts.permit && window.__papers.at(-1) === null`) && (await coins()) < c1 && !(await g(`ctx.bigidea.paper(${r}.site)`)));

    // ── a ride with him (features/works brings it) ──
    await g(`(() => { const r = ${r}; r.idea = ctx.bigidea.ideas.clean(Object.assign({}, r.idea, { opts: Object.assign({}, r.idea.opts, { permit: "none" }) })); r.st = "on"; r.up = 60; r.night = -1; r.fights = [{ who: "inspector", name: "Inspector Pinchas", k: "stopwork", at: 1, left: 3, push: 4, on: 1 }]; ${E}.FORCE.roll = 0; window.__rode = 0; ctx.bigidea.paper(r.site, { ride: async () => (window.__rode++, true) }); return true; })()`);
    await t.until(`__lulu3d.ctx.dialogOpen`, "the inspector again", 5000); t.check("take him for a ride", await pick("/for a ride/")); await t.frames(8); await drain(); t.check("he rode, he screamed, the paper's gone", await g(`window.__rode === 1 && !ctx.bigidea.ideas.paperOf(${r})`)); await g(`(${E}.FORCE.roll = undefined, true)`);

    // ── lost with the paper on it ──
    for (const can of [false, true]) { await g(`(() => { const D = ${B}; D.S.runs.forEach(r => D.E.ON(r) && D.E.stop(r)); ctx.works.seizes = ${can}; window.__lost.length = 0; const r = D.E.begin(ctx.bigidea.ideas.clean({ do: "build", what: "wheel", where: "coney:extra", how: "own", seed: 8, opts: { permit: "none" } })); r.b = 6; r.b0 = 0; r.fights = [{ who: "inspector", name: "Inspector Pinchas", k: "stopwork", at: 1, left: 3, push: 900, on: 1 }]; for (let k = 0; k < 40; k++) if (ctx.bigidea.ideas.roll(r.id = "iseize" + k, r.idea.seed, "seized") < 0.5) break; D.E.beatRun(r); return true; })()`);
      t.check(can ? "the town takes it, when features/works can show that" : "till then: taken down", (await g(`window.__lost.join()`)) === (can ? "seized" : "fell") && await g(`${S}.news.some(n => /The town took it/.test(n.text))`), await g(`window.__lost.join()`)); await t.frames(3); }
  },
};
