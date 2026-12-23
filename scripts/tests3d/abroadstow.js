// 🧳 ci/freedom (golden rule 14) — gate 18's boarding line (features/abroad/stowaway.js, through the terminal's addBuilder;
// features/airport untouched): no ticket → "just looking" first (nothing happens) · "a seat?" → the agent sends her to the
// real road (the TKA island) · shuffle in with the Bubbes → caught every time: Rex, Officer Segal, STOWAWAY ATTEMPT on her
// file, walked back to the hall's front · with a ticket the line isn't hers to sneak · Shabbos: the agent's line only.
// FREEDOM_PICS=1 → 3d/docs/qa/freedom-gate18-<side>.png
const path = require("path");
module.exports = {
  name: "abroadstow",
  viewport: { width: 844, height: 390 },
  query: "&abroad=1&enable=airport,interiors,foot,law,phone,react",
  save2d: { totalCoins: 400, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    const g = t.game, D = `window.__abroad ? window.__abroad.debug : ctx.abroad.debug`;
    const date = d => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(d)}), true))`);
    await date("2026-11-24T11:00");
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run", 60000);
    if (await g(`ctx.state === "playing" && !ctx.foot.active`)) await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 60000);
    await g(`(ctx.abroad.debug.S.ticket = null, true)`);
    await g(`(window.__entered = ctx.airport.debug.enterTerminal(), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.def.id === "terminal" && window.__interiors.room.ready`, "in Terminal 4½", 120000)) return;
    await t.frames(20);
    const R = `window.__interiors.room`;
    t.check("the boarding line stands at gate 18", await g(`!!${R}.hots.find(h => h.id === "stowLine")`));
    const opts = () => t.L(`document.querySelector("#dialog.open") ? [...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent) : []`);
    const pickOpt = k => t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden")[${k}])`);
    const drain = async () => { for (let i = 0; i < 40 && await g(`ctx.dialogOpen`); i++) { if ((await opts()).length) return; await t.tap(0); await t.frames(3); } };
    const waitOpts = async () => { for (let i = 0; i < 60; i++) { const o = await opts(); if (o.length) return o; await t.frames(3); } return []; };
    const last = () => g(`(l => l[l.length - 1] || "")(ctx.abroad.debug.SW.log)`);
    const go = () => g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "stowLine"); r.lulu.obj.position.set(h.x, 0, h.z + 0.4); r.lulu.obj.rotation.y = Math.PI; r.updateCamera(0, true); h.action(r, h); return true; })()`);
    const c0 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    await go();
    const o = await waitOpts();
    t.check(`the agent asks for a boarding pass: look first, a seat, the sneak (${o.join(" · ")})`, /Just looking/.test(o[0] || "") && /seat/.test(o[1] || "") && /Bubbes/.test(o[2] || ""));
    if (process.env.FREEDOM_PICS === "1") { const DIR = path.join(__dirname, "..", "..", "3d", "docs", "qa"); for (const [w, h, side] of [[844, 390, "844x390"], [390, 844, "390x844"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); await t.page.screenshot({ path: path.join(DIR, `freedom-gate18-${side}.png`) }); } await t.page.setViewportSize({ width: 844, height: 390 }); }
    await pickOpt(0); await drain();
    t.check("just looking: nothing happens", await last() === "look" && await g(`!ctx.law.warrants.some(c => /STOWAWAY/.test(c))`));
    await go(); await waitOpts(); await pickOpt(1); await drain();
    t.check("a seat? → the TKA island (the real road)", await last() === "seat");
    await go(); await waitOpts(); await pickOpt(2);
    for (let i = 0; i < 120 && await last() !== "caught"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(4); }
    t.check("🤫 in the line with the Bubbes: Rex + Officer Segal — STOWAWAY ATTEMPT on her file", await g(`ctx.law.warrants.some(c => /STOWAWAY/.test(c))`));
    t.check("…walked back to the hall's front", await g(`(() => { const r = ${R}, d = r.spot("door") || { x: -26, z: 0 }; return Math.hypot(r.lulu.obj.position.x - d.x, r.lulu.obj.position.z - d.z) < 4; })()`));
    await g(`(ctx.abroad.debug.S.ticket = { leg: "out", test: 1, out: { k: null, step: "open" } }, true)`);
    t.check("with a ticket of her own the line isn't hers to sneak", await g(`(h => !!h.enabled && !h.enabled(${R}))(${R}.hots.find(h => h.id === "stowLine"))`));
    await g(`(ctx.abroad.debug.S.ticket = null, true)`);
    await date("2026-11-28T11:00");
    await go(); await t.frames(10); const o2 = await opts(); await drain();
    t.check("Shabbos: the agent's line only, no sneak", await last() === "holy" && !o2.some(x => /Bubbes/.test(x)));
    await date("2026-11-24T11:00");
    t.check("never a coin out", await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`) <= c0);
  },
};
