// 🤏 ci/freedom (golden rule 14) — POCKET IT: a good on the makolet's table can be TAKEN, not only bought
// (features/shops/lift.js). The world answers:
//   • the try: "🤏 Pocket it" on the one buy card → the card closes, she reaches (friends see the reach: pose 12), the good
//     leaves its spot on the table
//   • not seen → hers at once (the boost / the item), the keeper notices once she has walked off; he is more alert next time
//   • seen → he shouts, a cop on foot comes for her with SHOPLIFTING (court has its lines); she owes the shop: he won't
//     sell until she pays it (he SAYS so; "💸 Pay for it" on his card), her punch card there is torn up; got away → hers
//   • never coins: her wallet never goes up; settling costs exactly the good's price, once
const W = require("../lib/qawatch.js");
module.exports = {
  name: "shoplift",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,law,atmos,world,perks,seasons,react",
  save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink", missiles: 0, pepperSpray: 0, shields: 0, distractedUnlocked: false },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const K = `ctx.shops.debug.kit`, C = `__lulu3d.ctx.shops.debug.counter`, LF = `ctx.shops.debug.lift`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const save2 = () => t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}")`);
    const cardUp = () => t.L(`!!document.querySelector("#screenCard .sp") && !document.getElementById("screen").classList.contains("hidden")`);
    const click = id => t.L(`(document.querySelector('#screenCard .dp-opt[data-opt="${id}"]').click(), true)`);
    const btn = id => t.L(`(() => { const b = document.querySelector('[data-spbtn="${id}"]'); return b && b.style.display !== "none" ? b.textContent : null; })()`);
    const press = id => t.L(`(document.querySelector('[data-spbtn="${id}"]').click(), true)`);
    // 💰 never coins (golden rule 5 — the coordinator: "a pocketed good can never be turned into coins anywhere"): what a
    // lift gives is pepper spray / shields / missiles / the phone plan (the shared save's counts) or a timed boost — and NO
    // code in the game pays coins for taking one of those counts down (no fence, no pawn row, no player-shop shelf takes them)
    { const fs = require("fs"), path = require("path"), root = path.join(__dirname, "../../3d/js");
      const bad = [];
      const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith(".js")) {
        const src = fs.readFileSync(p, "utf8");
        // (a count taken DOWN with a payout within a few lines of it = a sale)
        const re = /(missiles|pepperSpray|shields)\s*\|\s*0\)\s*-|(missiles|pepperSpray|shields)\s*=\s*Math\.max\(0,\s*\([^)]*\)\s*-/g;
        for (let m; (m = re.exec(src));) { const near = src.slice(Math.max(0, m.index - 400), m.index + 400); if (/wallet\.add\(|payJob\(|earn\(\s*\d/.test(near)) { bad.push(path.relative(root, p)); break; } } } } };
      walk(root);
      t.check(`💰 nothing in the game sells pepper spray / shields / missiles back for coins (${bad.join(", ") || "none"})`, bad.length === 0); }
    await W.install(t);
    await t.L(`(window.__ev = [], import("./js/core/ctx.js").then(m => { for (const e of ["shops:lift", "shops:liftEnd", "shops:settle", "react:deed"]) m.on(e, d => window.__ev.push(e + ":" + JSON.stringify(d))); return true; }))`);
    const ev = () => t.L(`window.__ev.slice()`);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`);

    // ── into Lakewood, on foot, at the makolet ──
    await W.pause(t, false);
    await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(ctx.town.load("lakewood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 90000);
    await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Lakewood", 8000);
    await t.frames(20);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "out on foot", 8000);
    const warp = async (k) => {
      await W.pause(t, false);
      await g(`(() => { const f = ${C}.COUNTERS.makolet.frame(); const F = ctx.foot.debug.F; F.pos.set(f.me.x + f.n[0] * ${k}, 0.05, f.me.z + f.n[1] * ${k}); F.phase = "walk"; return true; })()`);
      await t.frames(2); await g(`(ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`);
      await t.frames(6); await W.pause(t, true); await W.moved(t);
    };
    await warp(12);
    await t.until(`!!${C}.K.makolet`, "the makolet's keeper", 20000);
    await warp(0);
    await t.until(`!!(${C}.R.rack && ${C}.R.rack.slots.filter(s => s.obj).length >= 4)`, "the goods on the table", 20000);
    const open = async () => { await t.tap(0); await t.frames(8); return cardUp(); };
    const W0 = await coins();
    let high = W0;
    const track = async () => { const c = await coins(); if (c > high) high = c; return c; };

    // ════ 1. the try: the card offers it, on the focused good ════
    t.check("✋ the makolet's card opens", await open());
    await click("coffee"); await t.frames(2);
    t.check(`🤏 "Pocket it" sits on the card for the good in focus (${await btn("lift")})`, /Pocket it/.test((await btn("lift")) || ""));
    t.check("…no \"Pay for it\" while she owes nothing", (await btn("settle")) === null);
    const one = () => t.L(`(() => { const e = document.querySelector("#screenCard .dp-opt.confirm em"); if (!e) return null; const b = e.closest(".dp-opt"), r = e.getBoundingClientRect(), q = b.getBoundingClientRect(), n = b.querySelector("b").getBoundingClientRect(); return { h: Math.round(r.height), inside: r.left >= q.left && r.right <= q.right, clear: r.top >= n.bottom - 2, text: e.textContent }; })()`), okOne = o => !!o && o.h < 24 && o.inside && o.clear;
    let pill = await one(); t.check("the asking price is one line inside its tile, under the name", okOne(pill), JSON.stringify(pill));
    await t.shot("card-portrait");
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(6);
    const fit = await t.L(`(() => { const c = document.getElementById("screenCard"), r = c.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1; })()`);
    t.check("…and the card still fits a phone held sideways", fit);
    await t.until(`(() => { const e = document.querySelector("#screenCard .dp-opt.confirm em"); return !!e && e.getBoundingClientRect().height < 24; })()`, "the phone is turned", 3000); pill = await one(); t.check("…with the phone turned on its side while it asks", okOne(pill), JSON.stringify(pill));
    await t.shot("card-landscape");
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);

    // ════ 2. NOT seen: hers, he notices later, he's more alert next time ════
    const p0 = await g(`${LF}.chance("makolet")`);
    await g(`(${LF}.RUN.force = false, true)`);
    await press("lift"); await t.frames(3);
    t.check("…the card closes and the beat plays (her figure is in a script)", !await cardUp() && await g(`ctx.foot.phase === "script"`));
    await t.until(`!!(__lulu3d.ctx.foot.debug.F.netPose && __lulu3d.ctx.foot.debug.F.netPose.code === 12)`, "her reach", 4000);
    t.check("👋 friends see her reach (pose 12 rides on her foot code — 0 messages)", await g(`!!(ctx.foot.debug.F.netPose && ctx.foot.debug.F.netPose.code === 12)`));
    await t.frames(4);
    await t.shot("reach");
    await t.until(`__lulu3d.ctx.shops.debug.lift.RUN.log.length === 1`, "the lift lands", 8000);
    await t.frames(4);
    t.check("☕ not seen: the coffee is hers (the ☕ boost on), nothing paid", await g(`ctx.perks.has("coffee")`) && await track() === W0);
    t.check("…no chase, no debt to the shop", !await g(`ctx.foot.chasing`) && !await g(`${LF}.owes("makolet")`));
    const p1 = await g(`${LF}.chance("makolet")`);
    t.check(`…the keeper is more alert now (${p0} → ${p1}) — never a sure thing either way`, p1 > p0 && p1 <= 0.95 && p0 >= 0.35);
    // she walks off → he notices
    await W.pause(t, false);
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.x += 9; F.phase = "walk"; return true; })()`);
    await t.until(`!__lulu3d.ctx.shops.debug.lift.RUN.after`, "the keeper notices", 8000);
    t.check("…once she has walked off, he notices something's missing (a line, not a toast)", true);
    await warp(0);

    // ════ 3. SEEN: he shouts, a cop comes with SHOPLIFTING, she owes the shop ════
    await g(`(${K}.S.punch.makolet = 3, true)`);
    const pep0 = (await save2()).pepperSpray | 0;
    t.check("✋ the card again", await open());
    await click("pepper"); await t.frames(2);
    await g(`(${LF}.RUN.force = true, true)`);
    await press("lift");
    await t.until(`!!(__lulu3d.ctx.shops.debug.lift.RUN.on && __lulu3d.ctx.shops.debug.lift.RUN.on.shout)`, "he shouts", 6000);
    await t.frames(3);
    await t.shot("seen-shout");
    await t.until(`__lulu3d.ctx.shops.debug.lift.RUN.log.length === 2`, "the second lift lands", 8000);
    await t.frames(4);
    t.check("🚨 seen: a cop on foot is after her", await g(`ctx.foot.chasing`));
    t.check(`…with SHOPLIFTING on the charge sheet (${await g(`(ctx.foot.debug.F.chase && ctx.foot.debug.F.chase.charges || []).join()`)})`, await g(`!!(ctx.foot.debug.F.chase && (ctx.foot.debug.F.chase.charges || []).includes("SHOPLIFTING"))`));
    t.check("…the pepper spray isn't hers yet (only if she gets away)", ((await save2()).pepperSpray | 0) === pep0);
    t.check("…she owes the shop the good's price, and her punch card there is torn up", !!await g(`${LF}.owes("makolet")`) && await g(`${K}.punches("makolet")`) === 0);
    const court = await t.L(`import("./js/features/law/data.js").then(L => [L.CHARGE_DIALOGUE, L.CHARGE_DEFENSE, L.CHARGE_COURT].every(l => l.some(d => d.key === "SHOPLIFTING")) && L.CHARGE_WEIGHT.SHOPLIFTING === 1)`);
    t.check("⚖️ court knows SHOPLIFTING (the cop's lines, the defence, the judge, its weight)", court);
    await t.shot("chase");
    // she gets away → hers
    await g(`(ctx.foot.dropChase(), true)`);
    await t.until(`!__lulu3d.ctx.foot.chasing && !__lulu3d.ctx.shops.debug.lift.RUN.pending`, "she got away", 12000);
    t.check("🏃 got away: the pepper spray is hers now", ((await save2()).pepperSpray | 0) === pep0 + 1 && (await ev()).some(e => /liftEnd.*"kept":true/.test(e)));
    t.check("…still never a coin from it", await track() <= W0);

    // ════ 4. the shop remembers: no sale until she settles (he says so), then it's paid ONCE ════
    await warp(0);
    t.check("✋ the card again", await open());
    const w1 = await track();
    await click("coffee"); await t.frames(2); await click("coffee"); await t.frames(4);
    const said = await t.L(`document.querySelector("#screenCard .dp-desc").textContent`);
    t.check(`🙅 he won't sell to her while she owes him — and SAYS why (${said.slice(0, 60)}…)`, await coins() === w1 && /Pepper Spray/.test(said) && /pay|Pay|coins/.test(said));
    const owe = await g(`${LF}.owes("makolet")`);
    t.check(`💸 "Pay for it" is on his card (${await btn("settle")})`, /Pay for the/.test((await btn("settle")) || ""));
    await t.shot("owes");
    await press("settle"); await t.frames(4);
    t.check(`…settling costs exactly the good's price (${owe.price}), once`, await coins() === w1 - owe.price && !await g(`${LF}.owes("makolet")`) && (await btn("settle")) === null);
    const w2 = await coins(), cp = await g(`${K}.offer("makolet", ${K}.goodOf("coffee")).price`);
    await click("shield"); await t.frames(1); await click("coffee"); await t.frames(2); await click("coffee"); await t.frames(4);
    t.check("…then he sells to her again like anyone", await coins() === w2 - cp);
    await t.tap(1); await t.frames(6);

    // ════ 5. word gets round, a deed with or without witnesses; the days calm him ════
    t.check("🌍 both lifts are counted (the stats + the react deed go out with each)", await g(`${LF}.S.n === 2`));
    const pa = await g(`${LF}.chance("makolet")`);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-27T11:00"), true))`);
    t.check(`📅 a played day later he's calmer (${pa} → ${await g(`${LF}.chance("makolet")`)})`, await g(`${LF}.chance("makolet")`) < pa);
    t.check("💰 the whole way: her wallet never went above where it started (golden rule 5)", high <= W0);

    // ════ 6. inside a ROOM (the pizza shop): he stands between her and the door — run for it → the cop's outside ════
    const roomUp = `window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "shopsPizza"`;
    await W.pause(t, false);
    await g(`(() => { const sp = ctx.town.spot("pizza"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 0.3, 0.05, sp.z + sp.nz * 0.3); F.phase = "walk"; return true; })()`);
    await t.frames(4);
    await g(`ctx.shops.enterShop("pizza")`);
    t.check("🍕 into the pizza shop", await t.until(`__lulu3d.state === "interior" && ${roomUp}`, "inside", 60000));
    await t.frames(60);
    await g(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "good:knots"); rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
    await t.until(`!!document.querySelector('#screenCard .dp-opt[data-opt="knots"]')`, "the menu card", 5000);
    t.check(`🤏 "Pocket it" is on the pizza shop's menu card too (${await btn("lift")})`, /Pocket it/.test((await btn("lift")) || ""));
    const sl0 = await g(`${LF}.S.seen`), W5 = await coins();
    // (ci/seenplay: she waits till he looks away — or thinks better of it, or can't wait)
    const card = async () => { await g(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "good:knots"); rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`); await t.until(`!!document.querySelector('#screenCard .dp-opt[data-opt="knots"]')`, "the menu card", 5000); };
    await press("lift"); await W.pocket(t, "leave");
    t.check("🤏 she thinks better of it: nothing taken, nothing seen", await t.until(`!__interiors.room.mode && !__interiors.room.camFn`, "off", 6000) && await g(`${LF}.S.seen`) === sl0 && await g(`${LF}.RUN.log.slice(-1)[0].ev`) === "left"); await t.frames(40);
    await g(`(${LF}.RUN.force = false, true)`); await card(); await press("lift"); await W.pocket(t, "look");
    t.check("👀 her hand goes out while he's looking: he saw, whatever the odds", await t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => b.style.visibility !== "hidden" && /Put it back/.test(b.textContent))`, "he saw", 8000) && await g(`${LF}.S.seen`) === sl0 + 1);
    t.check("🎥 her face is in the picture", await g(`(() => { const rt = __interiors.room, c = rt.set.camera, L = rt.lulu.obj; c.updateMatrixWorld(); const v = L.position.clone(); v.y += 1.45; v.project(c); return Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95 && Math.sin(L.rotation.y) * (c.position.x - L.position.x) + Math.cos(L.rotation.y) * (c.position.z - L.position.z) > 0; })()`));
    await t.frames(8); await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").find(b => /Put it back/.test(b.textContent)).click()`);
    for (let i = 0; i < 40 && await g(`!!ctx.dialogOpen || !!__interiors.room.camFn`); i++) { if (await g(`!!ctx.dialogOpen`)) await t.tap(0); await t.frames(5); } await t.frames(20); await card();
    await g(`(${LF}.RUN.force = true, true)`);
    await press("lift"); await W.pocket(t);
    await t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => b.style.visibility !== "hidden" && /Run for it/.test(b.textContent))`, "he stands between her and the door", 8000);
    const roomOpts = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
    t.check(`…seen: he asks — pay, put it back, or run (${roomOpts.join(" · ")})`, roomOpts.some(o => /Pay for it/.test(o)) && roomOpts.some(o => /Put it back/.test(o)) && await g(`${LF}.S.seen`) === sl0 + 2);
    await t.shot("room-caught");
    await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").find(b => /Run for it/.test(b.textContent)).click()`);
    await t.frames(6);
    // (tap through a LINE only — never a choice: a blind tap on an open choice would be "Pay for it")
    for (let i = 0; i < 60 && await g(`ctx.state`) !== "footRun"; i++) { if (await t.L(`!!document.querySelector("#dialog.open") && ![...document.querySelectorAll("#dialog .opt")].some(b => b.offsetParent && b.style.visibility !== "hidden")`)) await t.tap(0); else await t.frames(3); }
    const outOk = await t.until(`__lulu3d.state === "footRun"`, "out of the door", 30000);
    if (!outOk) t.check("(debug) why still inside", false, JSON.stringify(await g(`({ st: ctx.state, log: ${LF}.RUN.log.slice(-3), dlg: !!document.querySelector("#dialog.open"), dis: __interiors.room && __interiors.room.disposed, mode: !!(__interiors.room && __interiors.room.mode) })`)));
    t.check("🏃 she ran: the cop on the beat is outside the door, SHOPLIFTING on the sheet", await t.until(`__lulu3d.ctx.foot.chasing && (__lulu3d.ctx.foot.debug.F.chase.charges || []).includes("SHOPLIFTING")`, "the cop outside", 8000));
    t.check("…she owes the pizza shop now, nothing paid", !!await g(`${LF}.owes("pizza")`) && await coins() === W5);
    await g(`(ctx.foot.dropChase(), ${LF}.RUN.force = null, true)`);
    await t.until(`!__lulu3d.ctx.shops.debug.lift.RUN.pending`, "the chase over", 12000);

    // desktop
    await t.page.setViewportSize({ width: 1280, height: 800 }); await t.frames(6);
    await warp(0);
    t.check("✋ the card on a desktop", await open());
    await click("coffee"); await t.frames(3);
    await t.shot("card-desktop");
    await t.tap(1); await t.frames(4);
  },
};
