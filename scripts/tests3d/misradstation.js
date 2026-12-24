// 🥔🚓 The second potato of the day, played through to the REAL station (features/misrad → ctx.abroad.trouble → features/iltrouble), out of it again, and back at the office.
const PART = [];
module.exports = {
  name: "misradstation", viewport: { width: 844, height: 390 }, query: "&enable=town,foot,interiors,pins,phone,guys,misrad,iltrouble,abroad,jerusalem,perks,law&randomCalls=0&abroad=il&town=jerusalem",
  save2d: { totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, O = "ctx.misrad.debug.OX.office", OX = "ctx.misrad.debug.OX", S = "ctx.misrad.debug.S", coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const step = async (n, fn) => { if (PART.length && !PART.includes(n)) return; try { await fn(); } catch (e) { t.check(`${n}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    /** Read on, choosing what matches `re` (a list: the first that fits), until `done`. */
    const talk = async (done, re = [], max = 160) => { let stuck = 0; for (let i = 0; i < max; i++) { if (await g(done)) return true; const o = await opts(); if (o.length) { let k = -1; for (const r of re) { k = o.findIndex(x => r.test(x)); if (k >= 0) break; } if (k < 0 && ++stuck > 6) { t.check("an answer for: " + o.join(" | "), false); return false; } if (k >= 0) { stuck = 0; await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); await t.frames(3); continue; } } else if (await g(`!!ctx.dialogOpen`)) await t.L(`document.getElementById("dialog").click()`); await t.frames(4); } return false; };
    const go = async (seed = {}) => { await g(`(Object.assign(${S}, ${JSON.stringify(Object.assign({ file: null, forged: 0 }, seed))}), ctx.interiors.misrad.enter({ from: "foot", door: "misrad", exit: () => ctx.misrad.back() }), true)`); return t.until(`__lulu3d.${O} && __lulu3d.${O}.rt.ready`, "inside", 60000); };
    const out = async () => { await talk(`!ctx.dialogOpen`, [/‹|Nothing|Sorry|Not now|just saying/i]); await g(`(${O} && ${O}.rt.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out again", 30000); await t.frames(5); };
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

    const { kit } = require("../lib/iltrouble.js"), K = kit(t); await IL(1, 11); await t.frames(20);
    await go({ spudDay: await t.L(`new Date().toDateString()`), spuds: 1, file: { paper: "chair", two: 1, four: 1, fake: 1, q: 0.5, extra: "mother", ok: 0, no2: 1, no4: 1, how: "", t: 0 } });
    await g(`(${OX}.auto = 1, ${OX}.cut = false, ctx.misrad.debug.F.u = 0, true)`); await turn(); await use("w4");
    const at = `(window.__interiors.room && window.__interiors.room.def.id === "ilstation")`; t.check("the second potato: she's taken to the station", await talk(at, [], 200) && await K.inside());
    t.check("…for the potato, and it was Dudi", /potato/.test(await K.S("case.what")) && await K.S("case.kind") === "paper" && await K.S("case.who") === "Dudi"); t.check("the office is over", await g(`!${O} || ${O}.rt.disposed === true`)); await t.shot("in");
    const c0 = await coins(); t.check("the ways out are asked", await K.toMenu()); await K.answer(/see the judge/); await K.answer(/“/); t.check("the judge has heard it", await K.through(`!ctx.iltrouble.debug.S.case && !ctx.dialogOpen`, 260)); if (await g(`ctx.state === "interior"`)) await g(`(__interiors.room.leave(), 1)`); t.check("out on the street", await K.outside()); t.check("the case is closed, no coins came of it", await coins() <= c0 && !await K.S("case"), `${c0} → ${await coins()}`);
    t.check("and City Hall lets her in again", await go({ spuds: 2 })); await t.frames(20); t.check("in the line's room, nothing stuck", await g(`!ctx.dialogOpen && ctx.state === "interior"`)); await g(`(${OX}.auto = null, ${OX}.speed = 1, ${OX}.cut = true, ctx.misrad.debug.F.u = null, true)`);
  },
};
