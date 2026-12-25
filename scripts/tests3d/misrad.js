// 🪟 WINDOW 4, played (features/misrad, ci/il-office): the door on Yaffo and its hours · "who's last?" · a cut stopped, a true one stopped (shame) · every way to the
// stamps ends in a permit: Geula's tea, both windows on three, Zvika's name, somebody else's place, a potato (which can be found out) · what's missing at the end ·
// the file keeps when she walks out. MIS_PART=<names> runs only those parts.
const PART = (process.env.MIS_PART || "").split(",").filter(Boolean);
module.exports = {
  name: "misrad", viewport: { width: 844, height: 390 }, query: "&enable=town,foot,interiors,pins,phone,guys,misrad&abroad=il&town=jerusalem",
  save2d: { totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, O = "ctx.misrad.debug.OX.office", OX = "ctx.misrad.debug.OX", S = "ctx.misrad.debug.S", coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const step = async (n, fn) => { if (PART.length && !PART.includes(n)) return; try { await fn(); } catch (e) { t.check(`${n}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    /** Read on, choosing what matches `re` (a list: the first that fits), until `done`. */
    const talk = async (done, re = [], max = 160) => { let stuck = 0; for (let i = 0; i < max; i++) { if (await g(done)) return true; const o = await opts(); if (o.length) { let k = -1; for (const r of re) { k = o.findIndex(x => r.test(x)); if (k >= 0) break; } if (k < 0 && ++stuck > 6) { t.check("an answer for: " + o.join(" | "), false); return false; } if (k >= 0) { stuck = 0; await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); await t.frames(3); continue; } } else if (await g(`!!ctx.dialogOpen`)) await t.L(`document.getElementById("dialog").click()`); await t.frames(4); } return false; };
    const go = async (seed = {}) => { await g(`(Object.assign(${S}, ${JSON.stringify(Object.assign({ file: null, forged: 0 }, seed))}), ctx.interiors.misrad.enter({ from: "foot", door: "misrad", exit: () => ctx.misrad.back() }), true)`); return t.until(`__lulu3d.${O} && __lulu3d.${O}.rt.ready`, "inside", 60000); };
    const out = async () => { await talk(`!ctx.dialogOpen`, [/‹|Nothing|Sorry|Not now|just saying/i]); await g(`(${O} && ${O}.rt.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out again", 30000); await t.frames(5); await g(`(ctx.guys.debug.reset(), true)`); };          // (nobody she owes from the part before calls her at the window in the next one)
    const use = id => g(`(() => { const r = ${O}.rt, h = r.hots.find(h => h.id === "${id}"); if (!h || (h.enabled && !h.enabled(r))) return false; const o = r.lulu.obj; o.position.x = h.x; o.position.z = h.z; r.use(h); return true; })()`);
    const free = `!${O}.busy && !${O}.rt.busy`;
    const line = async () => { await g(`(${OX}.speed = 8, true)`); if (!await g(`${O}.line.in`)) { t.check("she can ask who's last", await use("last")); await talk(`${O}.line.in && ${free}`); } };
    const turn = async () => { await line(); return t.until(`__lulu3d.${O}.win.st === "hers"`, "it's her turn", 60000); };
    const paid = p => `ctx.misrad.has("${p}") && !${S}.file`;
    /** From the window to the paper: the extra, whichever it is, and the fee. */
    const last = async (p, re = []) => { for (let i = 0; i < 6 && !await g(paid(p)); i++) { await talk(`(${free}) || ${paid(p)}`, [...re, /Hold the phone/, /^Pay/]); if (await g(paid(p))) break; const f = await g(`${O}.fetch`); if (f === "form") { await use("table"); await talk(free, [/except this one/]); } else if (f === "photo") { await use("booth"); await talk(free); } else if (f === "pen") { await g(`(${O}.pen = 1, true)`); } await use("w4"); } return talk(`${paid(p)} && ${free}`, [/^Pay/]); };
    if (!await t.until(`__lulu3d.state === "title"`, "the title", 60000)) return;
    await g(`(ctx.misrad.debug.reset(), ctx.guys.debug.reset(), true)`); await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in Jerusalem", 120000)) return;
    const IL = (d, h) => g(`(ctx.il.IL.force = { day: ${d}, hour: ${h} }, ctx.misrad.hours())`);

    await step("door", async () => {
      t.check("open on Monday morning, Friday till one, not at night", await IL(1, 11) === "open" && await IL(5, 12) === "open" && await IL(5, 14) === "shut" && await IL(1, 23) === "shut"); t.check("on Shabbos the doors are shut", await IL(6, 11) === "holy"); await IL(1, 11);
      await g(`(() => { const s = ctx.town.spot("iriya"), F = ctx.foot.debug.F; F.pos.set(s.x + s.nx * 1.2, 0, s.z + s.nz * 1.2); F.lulu.obj.position.copy(F.pos); return true; })()`); await t.frames(10); await t.tap(0); t.check("✋ at City Hall's door goes in", await t.until(`__lulu3d.${O} && __lulu3d.${O}.rt.ready`, "the office", 60000)); await g(`(${O}.rt.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(10);
      t.check("and she comes out at that door", await g(`(() => { const s = ctx.town.spot("iriya"), p = ctx.foot.pos; return Math.hypot(s.x - p.x, s.z - p.z); })()`) < 4.5);
    });
    await IL(1, 11);
    await step("line", async () => {
      await go(); await g(`(${OX}.cut = false, true)`); await use("w4"); await talk(free, [/my turn/]); t.check("the window isn't hers because she walked up to it", await g(`!${S}.file`)); await line(); t.check("she's behind the one who said 'me'", await g(`!!${O}.line.behind && ${O}.line.ahead() >= 1`));
      await g(`(${OX}.speed = 1, ${OX}.cut = true, 1)`); const cut = fair => g(`(() => { const o = ${O}, L = o.line; const id = ${fair} ? L.away || L.out : L.rest.shift(); o.win.st === "serve" || (o.win.st = "serve", o.win.id = null); o.win.t = 60; o.cut({ id, kind: ${fair} ? "back" : "question", fair: ${fair} }); return id; })()`);
      let n = await g(`${O}.line.ahead()`), id = await cut(false); await t.until(`__lulu3d.${O}.cutter && __lulu3d.${O}.cutter.there`, "somebody goes up", 30000); await use("p_" + id); await t.until(`!__lulu3d.${O}.cutter`, "said", 20000); t.check("there's a LINE: he goes and sits, nobody got ahead", await g(`${O}.line.ahead()`) === n); await t.until(`!Object.values(__lulu3d.${O}.q).some(q => q.mv)`, "sits", 40000);
      id = await cut(true); await t.until(`__lulu3d.${O}.cutter && __lulu3d.${O}.cutter.there`, "somebody comes back", 30000); const tr = await g(`${O}.line.trust`); await use("p_" + id); await t.until(`!__lulu3d.${O}.cutter`, "said", 20000); t.check("she stops somebody whose place it was: shame", await g(`${O}.line.trust`) < tr); await g(`(${OX}.cut = false, true)`); await out();
    });
    await step("tea", async () => {
      await go(); await g(`(${OX}.auto = 1, ${OX}.cut = false, true)`); const c0 = await coins(); await use("table"); await talk(`!!${S}.file && ${free}`, [/one chair/]); t.check("she fills in the form at the table", await g(`${S}.file.paper === "chair"`)); const tea = await g(`${O}.tea`), W = { mint: "Mint", lemon: "Lemon", verbena: "Verbena", none: "No sugar", one: "One sugar", three: "Three sugars" };
      const wrong = tea.herb === "mint" ? "Lemon" : "Mint"; await use("kettle"); await talk(`!!${O}.cup && ${free}`, [new RegExp("^" + wrong), new RegExp("^" + W[tea.sugar])]); await use("geula"); await talk(free, [/Give her the tea/]); t.check("the wrong tea is a wrong tea", await g(`!${S}.file.two && !${O}.cup`));
      const who = await g(`Object.keys(${O}.knows).find(k => ${O}.knows[k] === "herb")`); await use("p_" + who); await talk(free, [/How does Geula/, /‹/]); t.check("somebody in the room knows what goes in it", await g(`!!${O}.told.herb`));
      await use("kettle"); await talk(`!!${O}.cup && ${free}`, [new RegExp("^" + W[tea.herb]), new RegExp("^" + W[tea.sugar])]); await use("geula"); await talk(`${S}.file.four && ${free}`, [/Give her the tea/]); t.check("the right one: both stamps", await g(`!!(${S}.file.two && ${S}.file.four && !${S}.file.fake)`));
      await turn(); await use("w4"); t.check("and the window gives her the permit", await last("chair")); t.check("a real one, for its fee", await g(`ctx.misrad.papers.kind("chair") === "real"`) && c0 - await coins() === 15, String(c0 - await coins())); await t.frames(20); await t.shot("misrad-permit"); await out();
    });
    await step("three", async () => {
      await g(`(ctx.misrad.papers.tear("chair"), ctx.misrad.want("stand", "the falafel man"), true)`); await go(); await g(`(${OX}.auto = 1, ${OX}.cut = false, true)`); await turn(); await use("w4"); await talk(`${S}.file && ${S}.file.no4 && ${free}`, [/food stand/]); t.check("4 sends her to 2, and she's out of the line", await g(`!${O}.line.in`)); await use("w2"); await talk(free); t.check("2 sends her to 4", await g(`${S}.file.no2 === 1`));
      await out(); t.check("the file keeps when she walks out", await g(`${S}.file && ${S}.file.no2 === 1`)); await go(await g(`({ file: ${S}.file })`)); await g(`(${OX}.auto = 1, ${OX}.cut = false, true)`); await turn(); await use("w4"); t.check("both windows on three, and the permit", await last("stand", [/On three/])); t.check("the stand's paper", await g(`ctx.misrad.papers.kind("stand") === "real"`)); await out();
      // (the close-up stays on: sideways it was switched off as soon as it was set, and she timed two stamps against the back of a wall)
      await go({ file: { paper: "chair", two: 0, four: 0, fake: 0, q: 1, extra: "", ok: 1, no2: 1, no4: 1, how: "", t: 0 } }); await g(`(window.__p3 = ${O}.three({}), true)`); await t.frames(20);
      const eye = await g(`(() => { const r = ${O}.rt, p = r.set.camera.position; return [!!r.camFn, +p.x.toFixed(2), +p.z.toFixed(2)]; })()`); t.check("on three, the camera faces both windows from her side of the counter", eye[0] && eye[2] < 1.5, JSON.stringify(eye));
      await t.L(`Promise.race([window.__p3, new Promise(r => setTimeout(r, 20000))]).then(() => true)`); await g(`(Object.assign(${S}, { file: null }), true)`); await out();
    });
    await step("guy", async () => {
      await g(`(ctx.misrad.papers.tear("chair"), ctx.guys.debug.reset(), ctx.guys.owe("zvika"), true)`); await go(); await g(`(${OX}.auto = 1, ${OX}.cut = false, true)`); await use("w4"); await talk(`${free}`, [/Say a name/, /Zvika/, /one chair/, /Hold the phone/, /^Pay/]); t.check("Zvika's name: no line, and both stamps", await g(`${paid("chair")} || !!(${S}.file && ${S}.file.two && ${S}.file.four)`)); if (!await g(paid("chair"))) await use("w4"); t.check("the permit", await last("chair")); t.check("and now he'll call", await g(`ctx.guys.standing("zvika") === "debt"`)); await out();
    });
    await step("place", async () => {
      await g(`(ctx.misrad.papers.tear("chair"), true)`); await go({ file: { paper: "chair", two: 1, four: 1, fake: 0, q: 1, extra: "mother", ok: 0, no2: 1, no4: 1, how: "geula", t: 0 } }); await g(`(${OX}.auto = 1, ${OX}.cut = false, true)`); const by = await g(`${O}.placeBy`); await use("p_" + by); await talk(`${O}.persona && ${free}`, [/Take the place/]); const P = await g(`${O}.persona`); t.check("she's somebody else now, and closer", !!P && await g(`${O}.line.in`)); await turn(); await use("w4"); t.check("she knows her mother's name: the permit", await last("chair", [new RegExp("^" + P.mother + "$"), new RegExp("^" + P.street + "$")])); await out();
    });
    await step("potato", async () => {
      await g(`(ctx.misrad.papers.tear("chair"), true)`); await go({ file: { paper: "chair", two: 0, four: 0, fake: 0, q: 1, extra: "mother", ok: 0, no2: 1, no4: 1, how: "", t: 0 } }); await g(`(${OX}.auto = 1, ${OX}.cut = false, ctx.misrad.debug.F.u = 0, true)`); await use("basket"); await t.frames(8); await use("table"); await t.until(`__lulu3d.${S}.file.four && !__lulu3d.${O}.rt.busy`, "a lion, nearly", 40000); t.check("two homemade stamps", await g(`${S}.file.fake === 1 && ${S}.file.q > 0.6`), String(await g(`${S}.file.q`)));
      await turn(); await use("w4"); await talk(free); t.check("found out: no stamps, and Geula knows", await g(`!${S}.file.two && ${S}.forged === 1`)); await g(`(window.__tr = ctx.abroad.trouble, window.__got = null, ctx.abroad.trouble = o => { window.__got = o; return true; }, Object.assign(${S}.file, { two: 1, four: 1, fake: 1, q: 0.5 }), true)`); await turn(); await use("w4"); await talk(free); t.check("a second one the same day: Dudi calls the station", await g(`!!window.__got && window.__got.kind === "paper" && window.__got.who === "Dudi"`)); await g(`(ctx.abroad.trouble = window.__tr, true)`); await out(); await go(await g(`({ file: ${S}.file })`)); await g(`(${OX}.auto = 1, ${OX}.cut = false, true)`); await g(`(ctx.misrad.debug.F.u = 0.99, Object.assign(${S}.file, { two: 1, four: 1, fake: 1, q: 0.8 }), true)`); await turn(); await use("w4"); t.check("not found out: a homemade permit", await last("chair")); t.check("which is homemade", await g(`ctx.misrad.papers.kind("chair") === "homemade"`)); await g(`(ctx.misrad.debug.F.u = null, true)`); await out();
    });
    await g(`(${OX}.auto = null, ${OX}.speed = 1, ${OX}.cut = true, true)`);
  },
};
