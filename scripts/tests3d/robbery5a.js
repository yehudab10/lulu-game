// 🦹 ROBBERY, LANDING 5a, played (features/robbery — ci/robbery, roadmap 73). In Midwood:
//   • 🏧 the ATM's service hatch (atm.js): case it (the truck's round filled it), no key → her line, the key → the cassette
//     into the HOT purse + a warrant (the camera, always); robbed → empty until the truck comes again; a kid near → she won't
//   • 🚚 the armoured truck on its round (truck.js): it pulls up at the bank, the guard carries sacks in; a sack while he's
//     inside → hot (the ATM isn't filled that day); the next round: TWO guards (the bank remembers); a note → the whistle,
//     the cop on the beat (fast)
//   • 🛒 the makolet's till on the street (streettill.js): the inspector bluff pays; the sneak seen → put it back
//   • 🔥 no cap on the hot purse — a fat purse is heavy (more risk) instead (golden rule 14 › No hard limits)
// Pictures (ROBBERY_PICS=1): 3d/docs/qa/robbery-l5a-<what>-<side>.png at 844×390 + 390×844.
const path = require("path");
const W = require("../lib/qawatch.js");
const PICS = process.env.ROBBERY_PICS === "1";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "robbery5a",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: PICS ? 2 : 1,
  fast: !PICS,
  query: "&enable=town,law,atmos,world,perks,seasons,react,underworld,homes,storefronts,shops,robbery",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game, RB = `ctx.rob.debug`, A = `ctx.rob.debug.atm`, TK = `ctx.rob.debug.truck`, MK = `ctx.rob.debug.makolet`;
    const st = () => t.L(`__lulu3d.state`);
    const pic = async what => {
      if (!PICS) return;
      for (const [w, h, side] of [[390, 844, "up"], [844, 390, "side"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); await t.page.screenshot({ path: path.join(DIR, `robbery-l5a-${what}-${side}.png`) }); console.log("   · shot", what, side); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const endChase = async () => { await g(`(ctx.foot.chasing && ctx.foot.dropChase(), ctx.rob.debug.RB.outside = null, true)`); await t.until(`!__lulu3d.ctx.foot.chasing && !__lulu3d.ctx.foot.debug.F.chase`, "the chase over", 60000); };
    await W.install(t);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`);
    t.check("🦹 live (18+, US, a Tuesday)", await g(`!!ctx.rob && ctx.rob.live`));
    await W.pause(t, false);
    await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Midwood", 10000);
    await t.frames(20);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000);
    await g(`(${RB}.RB.force.hour = 12, ${RB}.RB.force.envelope = false, ${RB}.RB.force.truck = false, ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), true)`);
    // a round day for Midwood (the world's schedule) — the test's "today"
    const dn = await g(`(() => { const R = ctx.rob.debug.R; for (let d = 20786; d < 20806; d++) if (R.roundDay("midwood", d)) return d; return 0; })()`);
    t.check(`📅 Midwood's truck has round days (day ${dn}), two a week, never Sat / Sun`, dn > 0 && await g(`(() => { const R = ctx.rob.debug.R; let n = 0, we = 0; for (let d = 20786; d < 20786 + 70; d++) if (R.roundDay("midwood", d)) { n++; const wd = (d + 4) % 7; if (wd === 0 || wd === 6) we++; } return n === 20 && we === 0; })()`));
    await g(`(${RB}.RB.force.day = ${dn}, ${RB}.RB.force.linger = ${PICS ? 10 : 0}, ctx.rob.debug.S.atm = {}, ctx.rob.debug.S.truckHit = {}, ctx.rob.debug.S.places = {}, true)`);
    await g(`(window.__near1 = ctx.homes.near, ctx.homes.near = () => [], true)`);      // (no kid by the bank: the rule's own check is below)

    // ══ 1. 🏧 THE ATM ══
    const toHatch = `(() => { const sp = ctx.town.spot("bank"), p = ${A}.modelPt(sp, ${A}.HATCH.x + 0.4, ${A}.HATCH.z + 0.5); const F = ctx.foot.debug.F; F.pos.set(p.x, 0.05, p.z); F.phase = "walk"; return !!sp.cx || sp.cx === 0; })()`;
    t.check("🏧 the bank has its ATM (heist's model, useit's machine)", await g(toHatch));
    await t.frames(6);
    const lab = await g(`${A}.atmSpot.pos() ? ${A}.atmSpot.label() : ""`);
    t.check(`✋ at the machine's side: "${lab}"`, /service hatch/.test(lab));
    const n0 = await g(`${A}.atmHere("midwood")`);
    t.check(`💵 the truck filled it this morning: ${n0} in the cassette`, n0 >= 1300 && n0 <= 2300);      // (ci/crimepay: ATM.fill 1,600–2,300, drained a little by the hour)
    await g(`(${RB}.RB.force.menu = 0, ${A}.hatch(${A}.atmSpot.pos() && (() => { const sp = ctx.town.spot("bank"); return { p: ${A}.modelPt(sp, ${A}.HATCH.x, ${A}.HATCH.z), box: ${A}.modelPt(sp, ${A}.BOX.x, ${A}.BOX.z) }; })()))`);
    const cased = await g(`${RB}.RB.log.filter(l => l.ev === "atmCase").pop()`);
    t.check(`👀 casing it: what's in it (${cased && cased.n}), who's watching`, !!cased && cased.n === n0);
    const AT = `(() => { const sp = ctx.town.spot("bank"); return { p: ${A}.modelPt(sp, ${A}.HATCH.x, ${A}.HATCH.z), box: ${A}.modelPt(sp, ${A}.BOX.x, ${A}.BOX.z) }; })()`;
    await g(`(${RB}.S.keys = 0, true)`);
    t.check("🔑 no key → her line, nothing happens", await g(`(${RB}.RB.force.menu = 1, ${A}.hatch(${AT}))`) === "nokey");
    await g(`(ctx.homes.near = () => [{ top: 1.1 }], true)`);
    t.check("🍼 a kid by the machine → \"Not in front of the kid.\"", await g(`(${RB}.S.keys = 1, ${RB}.RB.force.menu = 1, ${A}.hatch(${AT}))`) === "kid" && await g(`${RB}.S.keys`) === 1);
    await g(`(ctx.homes.near = () => [], true)`);
    const hot0 = await g(`${RB}.S.hot`), w0 = await g(`ctx.law.warrants.length`);
    const r1 = g(`(${RB}.RB.force.menu = 1, ${RB}.RB.force.roll = false, ${A}.hatch(${AT}))`);
    await t.until(`__lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "atmTry")`, "the hatch job", 12000);
    await t.frames(2); await pic("atm");
    t.check("🏧 the service key: the cassette is hers", await r1 === "ok");
    const hot1 = await g(`${RB}.S.hot`);
    t.check(`🔥 into the HOT purse (+${hot1 - hot0}), the key snapped (${await g(`${RB}.S.keys`)} left)`, hot1 - hot0 === n0 && await g(`${RB}.S.keys`) === 0);
    t.check("📷 the camera got her face: a warrant (ATM BURGLARY)", await g(`ctx.law.warrants.length`) > w0 && await g(`ctx.law.warrants.includes("ATM BURGLARY (THE SERVICE HATCH)")`));
    t.check("🏧 robbed: empty until the truck comes again (no counter — the world's round)", await g(`${A}.atmHere("midwood")`) === 0 && await g(`${A}.atmHere("lakewood")`) > 0);
    t.check("🧠 the bank remembers her (bank@midwood)", await g(`ctx.rob.debug.R.alertNow(${RB}.S.places["bank@midwood"]) > 0.3`));

    // ══ 2. 🚚 THE TRUCK ══
    await g(`(${RB}.S.places = {}, ${RB}.S.atm = {}, ${RB}.RB.force.truck = true, ${RB}.RB.force.two = false, true)`);
    await g(`(() => { const sp = ctx.town.spot("bank"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 14, 0.05, sp.z + sp.nz * 14); F.phase = "walk"; return true; })()`);
    const tin = await t.until(`!!__lulu3d.ctx.rob.debug.truck.TK.t`, "the truck", 30000);
    if (!tin) console.log("   truck diag:", JSON.stringify(await g(`({ log: ${RB}.RB.log.slice(-4), live: ctx.rob.live, outside: ${RB}.RB.outside, chasing: !!(ctx.law && (ctx.law.chasing || ctx.law.fugitive)), foot: !!ctx.foot.chasing, busy: !!(ctx.heist && ctx.heist.busy && ctx.heist.busy("plan")), due: ${TK}.due(), sp: !!ctx.town.spot("bank"), d: (() => { const sp = ctx.town.spot("bank"); return Math.hypot(sp.x - ctx.foot.pos.x, sp.z - ctx.foot.pos.z); })(), spawning: ${TK}.TK.spawning })`)));
    t.check("🚚 SCHLEPPER ARMORED pulls up at the bank on its round", tin);
    await g(`(${RB}.RB.force.truck = false, true)`);
    t.check("📅 …once a round day: it won't come again today", await g(`(${RB}.RB.force.truck = null, ${RB}.RB.force.hour = 10.5, !${TK}.due())`) && await g(`(${RB}.S.truckDay = "x", ${TK}.due())`));
    await g(`(${RB}.S.truckDay = "midwood|" + ${dn}, ${RB}.RB.force.hour = 12, true)`);
    await g(`(${RB}.RB.force.truck = false, true)`);
    const toBack = `(() => { const T = ${TK}.TK.t, F = ctx.foot.debug.F; F.pos.set(T.back.x - Math.sin(T.h) * 0.6, 0.05, T.back.z - Math.cos(T.h) * 0.6); F.phase = "walk"; return true; })()`;
    await g(toBack);
    console.log("   truck:", JSON.stringify(await g(`${RB}.RB.log.filter(l => l.ev === "truckIn").pop()`)));
    t.check("💼 the guard carries a sack into the bank", await t.until(`(__lulu3d.ctx.rob.debug.truck.TK.t || {}).ph === "inside"`, "the guard inside", 60000));
    await g(toBack);
    t.check(`✋ at the back door: "${await g(`${TK}.truckSpot.pos() ? ${TK}.truckSpot.label() : ""`)}"`, /back door/.test(await g(`${TK}.truckSpot.pos() ? ${TK}.truckSpot.label() : ""`)));
    await g(`(${RB}.RB.force.menu = 0, ${TK}.menu())`);
    const hot2 = await g(`${RB}.S.hot`);
    const r2 = g(`(${RB}.RB.force.menu = 1, ${RB}.RB.force.roll = false, ${RB}.RB.force.driver = false, ${TK}.menu())`);
    await t.until(`__lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "truckTry")`, "the sack job", 12000);
    await t.frames(2); await pic("truck");
    t.check("🤫 a sack while he's inside — unseen", await r2 === "ok");
    const bag = (await g(`${RB}.S.hot`)) - hot2;
    t.check(`🔥 a sack: +${bag} hot (the biggest street job)`, bag >= 5500 && bag <= 7500);     // (ci/crimepay: TRUCK.bag)
    t.check("🏧 …and the ATM wasn't filled today (the truck never got there)", await g(`${A}.atmHere("midwood")`) === 0);
    await g(`(${TK}.despawn(), true)`);
    // the next round: two guards (the bank remembers)
    await g(`(${RB}.S.truckDay = "", ${RB}.RB.force.truck = true, ${RB}.RB.force.two = null, true)`);
    t.check("👮 the next round: a SECOND guard at the back door (the bank remembers)", await t.until(`!!(__lulu3d.ctx.rob.debug.truck.TK.t && __lulu3d.ctx.rob.debug.truck.TK.t.g2)`, "the truck with two guards", 30000));
    await g(`(${RB}.RB.force.truck = false, true)`);
    await g(toBack);
    await t.until(`(__lulu3d.ctx.rob.debug.truck.TK.t || {}).ph === "load"`, "the guard at the truck", 60000);
    const r3 = g(`(${RB}.RB.force.menu = 2, ${RB}.RB.force.roll = true, ${TK}.menu())`);
    await t.until(`__lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "truckTry" && l.note)`, "the note", 12000);
    await t.until(`__lulu3d.ctx.rob.debug.truck.TK.t && !__lulu3d.ctx.rob.debug.truck.TK.t.hold`, "the whistle", 15000); await pic("truck-two");
    t.check("📝 a note to his face → TWEEEET (he laughs)", await r3 === "whistle");
    t.check("🚓 …the cop on the beat, fast", await g(`!!(${RB}.RB.outside && ${RB}.RB.outside.fast)`) || await g(`!!ctx.foot.chasing`));
    await endChase();
    await g(`(${TK}.despawn(), true)`);

    // ══ 3. 🛒 THE MAKOLET'S TILL ══
    await g(`(${RB}.RB.force.roll = null, true)`);
    await g(`(() => { const sp = ctx.town.spot("makolet"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 3, 0.05, sp.z + sp.nz * 3); F.phase = "walk"; return true; })()`);
    t.check("🛒 the makolet's keeper at the counter", await t.until(`!!(__lulu3d.ctx.scene.getObjectByName("ShopKeeper_makolet") || {}).visible`, "the keeper", 30000));
    await g(`(() => { const sp = ctx.town.spot("makolet"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.ux * 1.45 + sp.nx * 0.6, 0.05, sp.z + sp.uz * 1.45 + sp.nz * 0.6); F.phase = "walk"; return true; })()`);
    await t.frames(4);
    const ml = await g(`${MK}.makoletTill.pos() ? ${MK}.makoletTill.label() : ""`);
    t.check(`✋ beside the keeper: "${ml}"`, /makolet's till/.test(ml));
    const MA = `(() => { ${MK}.makoletTill.pos(); const sp = ctx.town.spot("makolet"); return { p: { x: sp.x + sp.ux * 1.45, z: sp.z + sp.uz * 1.45 }, k: ${MK}.keeper(), sp }; })()`;
    const hot3 = await g(`${RB}.S.hot`);
    const r4 = g(`(${RB}.RB.force.menu = 2, ${RB}.RB.force.roll = false, ${MK}.menu(${MA}))`);
    await t.until(`!!__lulu3d.ctx.rob.debug.RB.job`, "the makolet job", 8000);
    await t.frames(2); await pic("makolet");
    t.check("🗣️ the inspector bluff at the makolet pays", await r4 === "ok" && await g(`${RB}.S.hot`) > hot3);
    // 🫳 by hand (streettill.js › byHand): her fistfuls, her own way out; then the same with the keeper looking round
    const sneak = async (roll, menu) => { await g(`(window.__mk = null, ${RB}.RB.force.menu = ${menu}, ${RB}.RB.force.roll = ${roll}, ${MK}.menu(${MA}).then(r => { window.__mk = r; }), true)`); await t.until(`!!__lulu3d.${MK}.hand && __lulu3d.${MK}.hand.state === "work"`, "the keeper's back is turned", 15000); };
    const h0 = await g(`${RB}.S.hot`); await sneak(false, "1"); t.check("🫳 the ✋ is the drawer", /fistful/.test(await g(`(${MK}.makoletTill.pos(), ${MK}.makoletTill.label())`)));
    await g(`(${MK}.makoletTill.act(), true)`); await t.frames(16); if (await g(`!!${MK}.hand && ${MK}.hand.state !== "peek"`)) await g(`(${MK}.makoletTill.act(), true)`); await t.frames(3); await pic("makolet-hand"); const n2 = await g(`${MK}.hand.n`);
    await g(`(() => { const sp = ctx.town.spot("makolet"), F = ctx.foot.debug.F; F.pos.set(sp.x + sp.ux * 1.45 + sp.nx * 3, 0.05, sp.z + sp.uz * 1.45 + sp.nz * 3); return true; })()`);
    t.check("…she walks off with what she took", await t.until(`window.__mk != null`, "off", 15000) && await g(`window.__mk`) === "ok" && n2 >= 1 && await g(`${RB}.S.hot`) > h0 && !await g(`!!${MK}.hand`), String(n2));
    await g(`(() => { const sp = ctx.town.spot("makolet"), F = ctx.foot.debug.F; F.pos.set(sp.x + sp.ux * 1.45 + sp.nx * 0.6, 0.05, sp.z + sp.uz * 1.45 + sp.nz * 0.6); return true; })()`); await t.frames(6);
    await sneak(true, "[1, 0]"); await g(`(${MK}.makoletTill.act(), true)`);
    t.check("🤫 the sneak seen → put it back (nothing taken, she's known there)", await t.until(`window.__mk != null`, "the answer", 20000) && await g(`window.__mk`) === "put-back" && await g(`ctx.rob.debug.R.alertNow(${RB}.S.places["makolet@midwood"]) > 0.3`));

    // ══ 4. 🔥 NO CAP — A FAT PURSE IS HEAVY ══
    await g(`(${RB}.S.hot = 0, true)`);
    const pLight = await g(`${RB}.riskNow(0.2, "", 0)`);
    await g(`(${RB}.addHot(4000), true)`);
    t.check(`🔥 no cap on the hot purse (${await g(`${RB}.S.hot`)})`, await g(`${RB}.S.hot`) === 4000);
    t.check(`🎒 …a fat purse is noticed: the risk ${pLight.toFixed(2)} → ${(await g(`${RB}.riskNow(0.2, "", 0)`)).toFixed(2)}`, await g(`${RB}.riskNow(0.2, "", 0)`) > pLight + 0.1);
    t.check(`🧺 …and a big load washes worse (900 → ${await g(`${RB}.R.washed(900)`)} < 9 × ${await g(`${RB}.R.washed(100)`)})`, await g(`${RB}.R.washed(900) < 9 * ${RB}.R.washed(100)`));
    await g(`(${RB}.S.hot = 0, true)`);

    // ══ 5. 🕯️ SHABBOS ══
    await g(`(${RB}.RB.force.holy = true, true)`);
    await g(toHatch);
    t.check("🕯️ Shabbos: no hatch, no truck, no till", await g(`${A}.atmSpot.pos() === null && ${MK}.makoletTill.pos() === null && !${TK}.due() || !ctx.rob.live`));
    await g(`(${RB}.RB.force.holy = null, ${RB}.RB.force.menu = null, ${RB}.RB.force.roll = null, ${RB}.RB.force.day = null, ${RB}.RB.force.truck = null, ctx.homes.near = window.__near1, true)`);
  },
};
