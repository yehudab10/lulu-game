// 🚪 SOMEBODY'S AT THE DOOR + a week-old player's evening (ci/polish-connect part 8): yesterday's call knocks at her own door; not opening is
// an answer too; Chani's drawing stays on the wall; the first call of a shift is there when she clocks in; one tax bill, not eight; Ima's list.
module.exports = {
  name: "guests", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,foot,town,interiors,memory,realestate,decor,houseitems,cars,garage,phone,homes,perks,law,purpose,careers,cityhall,connect,react,day,market&randomCalls=0",
  save2d: { totalCoins: 90000, cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, worldHome: { starts: 5, drives: 3, wayHint: 1 } } },
  async run(t) {
    const g = t.game, D = "ctx.guests.debug", R = "window.__interiors.room", dlg = () => t.L(`document.querySelector("#dialog").innerText.replace(/\\s+/g, " ")`);
    await t.click(/PLAY/); if (!await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos && __lulu3d.ctx.realestate.listings().length > 0`, "on foot in Midwood", 60000)) return;
    await g(`(${D}.TUNE.first = [1, 1], ${D}.TUNE.from = 0, ${D}.TUNE.to = 24, 1)`);
    const id = await g(`(() => { const D = ctx.realestate.debug; for (const h of ctx.realestate.listings()) if (h.town !== "lakewood" && D.buyNow(h.id)) return h.id; return null; })()`); if (!t.check("she buys a house", !!id)) return;
    const home = async () => { await g(`ctx.realestate.goIn(${JSON.stringify(id)}, "owner")`); return t.until(`__lulu3d.state === "interior" && ${R} && ${R}.ready`, "in her house", 60000); };
    const out = async () => { await g(`(__interiors.force.escape = false, ${R}.leave(), 1)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(6); };
    const use = q => g(`(() => { const r = ${R}, h = r.hots.find(x => x.id === "${q}"); r.lulu.obj.position.set(h.x, 0, h.z - 0.5); r.use(h); return 1; })()`);
    const answer = async re => { for (let i = 0; i < 40; i++) { if (re.test(await dlg())) return t.click(re); await t.tap(0); await t.frames(8); } return false; };
    const done = () => t.until(`!__lulu3d.ctx.guests.debug.G.st && !__lulu3d.ctx.dialogOpen`, "they've gone", 40000);
    const finish = async () => { for (let i = 0; i < 60 && await g(`!!${D}.G.st`); i++) { if (await t.L(`__lulu3d.ctx.dialogOpen`)) await t.tap(0); await t.frames(10); } await done(); };
    const knock = () => t.until(`__lulu3d.ctx.guests.debug.G.st === "knock"`, "a knock", 40000);

    // ── yesterday's call ──
    await g(`(${D}.S.call = { name: "Swallowed a domino", place: "the Kleins'", q: "well", role: "nurse", at: Date.now() }, 1)`);
    const c0 = await g(`L3.wallet.coins`);
    if (!await home() || !await knock()) return;
    await use("guestDoor"); t.check("the mother of yesterday's call, by her name", await t.until(`/KLEIN/i.test(document.querySelector("#dialog").innerText)`, "Mrs. Klein", 15000));
    await answer(/Eat it with me/); await finish();
    t.check("she's fed, not paid; the call is answered", await g(`ctx.perks.has("fed") && !${D}.S.call && ${D}.S.g.call.warm === 2`) && (await g(`L3.wallet.coins`)) <= c0 + 100);
    t.check("nobody else tonight", await g(`${D}.S.came !== ""`)); await out();
    await home(); await t.frames(120); t.check("…and nobody knocks when she comes back in", await g(`${D}.G.st === ""`)); await out();

    // ── the crayon ──
    await g(`(${D}.force("fayge", 0), 1)`); await home(); await knock(); await use("guestDoor"); await answer(/What could happen/); await finish();
    t.check("Chani's drawing is on the wall", await g(`!!${R}.data.crayon`)); await g(`(${D}.G.force = null, 1)`); await out(); await home(); await t.frames(5);
    t.check("…and still there next time", await g(`!!${R}.data.crayon`)); await use("crayon"); await answer(/Wash it off/); await t.frames(20);
    t.check("…until she washes it off", await g(`!${R}.data.crayon`)); await out();

    // ── the tax man; and not opening ──
    await g(`(ctx.cityhall.tax.taxToday(), ${D}.force("clerk", 0), 1)`); const owed = await g(`ctx.cityhall.tax.owed()`);
    await home(); await knock(); await out();
    t.check("she left without opening: he remembers", await g(`!!${D}.S.g.clerk.missed`), String(owed));
    await g(`(${D}.G.force = null, 1)`);

    // ── the third week: Officer Knish brings her shoelaces; then the whole street is in her house, and the plate stays ──
    await g(`(${D}.S.g = {}, ${D}.G.force = null, ${D}.S.eve = 20, ${D}.S.came = "", ctx.cityhall.tax.payNow("test"), 1, 1)`);
    await t.L(`import("./js/core/ctx.js").then(m => (m.emit("law:arrest", { charges: [] }), 1))`);
    const night = async who => { await home(); if (!await knock()) return false; const w = await g(`${D}.G.who.g.id`); t.check(who + " at the door", w === who, w); await use("guestDoor"); return w === who; };
    await night("knish"); await answer(/didn't have to come/); await finish(); t.check("her record: once, and he brought them", await g(`${D}.S.law.n === 1 && !!${D}.S.law.told`)); await out();
    await g(`(${D}.S.came = "", ["neighbor", "ima", "fayge", "dina", "work"].forEach(k => (${D}.S.g[k] = { n: 9, at: 12, warm: 2 })), ${D}.S.flags.party = 1, 1)`);
    if (await night("party")) {
      t.check("everybody she has let in stands there", await t.until(`window.__interiors.room.people.filter(p => /^party-/.test(p.id)).length >= 5`, "the guests", 20000), await g(`${R}.people.map(p => p.id).join(" ")`));
      await answer(/don't know what to say/); await finish();
      t.check("they go home, the plate stays on the wall", await g(`!${R}.people.some(p => /^party-/.test(p.id)) && !!${R}.data.plate && !${R}.camFn`));
    }
    await out(); await home(); t.check("…and hangs there the next time", await g(`!!${R}.data.plate`)); await out();

    // ── the shift: bed four is there when she clocks in ──
    await g(`(ctx.careers.debug.hire("nurse"), 1)`);
    const h = await g(`(s => ({ x: s.x + (s.nx || 0) * 0.4, z: s.z + (s.nz || 0) * 0.4 }))(ctx.town.spot("hospital"))`); await g(`(ctx.foot.debug.F.pos.set(${h.x}, 0.05, ${h.z}), 1)`); await t.frames(20); if (await g(`L3.state`) === "footRun") await t.tap(0);
    if (!await t.until(`__lulu3d.state === "interior" && ${R}.ready && ${R}.def.id === "hospital"`, "in the hospital", 40000)) return;
    const seed = await g(`(() => { const P = ctx.careers.debug; for (let s = 1; s < 400; s++) { const p = P.R.planShift(P.ROLES.nurse, 1, s); if (p.calls[0].id === "bedside") return s; } return 0; })()`);
    await t.L(`import("./js/features/careers/engine.js").then(E => E.startShift("nurse", ${seed}))`); await t.frames(20);
    t.check("bed four first: he's in it, she needn't go out and come back", await g(`${R}.hots.some(h => h.id === "bed4")`), String(seed));
    t.check("the shift is what the screen says inside, not Ima's list", /Bed four/.test(await t.L(`(document.querySelector(".careers-chip") || {}).innerText || ""`)));

    t.check("walking alone she thinks about her own life: the key, the job", await g(`(l => l.some(x => /key/.test(x)) && l.some(x => /job|work/i.test(x)))(ctx.blocktalk.mine())`));

    // ── words that were not true ──
    const msgs = await g(`(() => { const I = ctx.phone.inbox; for (let i = 0; i < 3; i++) I.post({ from: "City Hall", thread: "City Hall", msg: "Your property tax for today: " + i, about: "tax" }); const n = I.msgs.filter(m => m.ab === "tax").length; I.forget("City Hall", "tax"); return [n, I.msgs.filter(m => m.ab === "tax").length]; })()`);
    t.check("one tax bill, not three; none once it's paid", msgs[0] === 1 && msgs[1] === 0, JSON.stringify(msgs));
    const ima = await g(`(() => { const Y = ctx.day.debug, was = Y.DAY.list; Y.DAY.list = [ctx.day.ITEMS.errand.find(x => x.id === "yeshivaLunch") ? "yeshivaLunch" : was[0], "myShift", was[2]]; const l = ctx.day.imaLine(); Y.DAY.list = was; return l; })()`);
    t.check("Ima's sentence has no hole in it", !/: ,|, ,|undefined/.test(ima || ""), ima || "");
  },
};
