// 🦹 ROBBERY, LANDING 2, played (features/robbery — ci/robbery, roadmap 73). In Midwood with the fake controller:
//   • 🥖 the bakery's till: the same menu as the pizza shop; its money comes in the morning; a sneak → HOT money
//   • 🚓 caught is a SCENE: his hand on her shoulder → 🏃 run (he's shaken off, the chase goes on) · 🗣️ talk (the hot
//     money goes "as evidence", she walks) · 🍩 an honest cop → BRIBING on the sheet, the arrest · 🙌 quietly → the arrest
//   • 🌙 after hours: inside a dark shop (storefronts' back door) the register + ✋ "🧾 The drawer": quiet → hot; once a
//     shop a day; 🔨 forcing the cash box always rings the alarm → the cop on the step (BURGLARY)
//   • 💼 the fat envelope: a man in a suit out of the bank at ~2 pm, once a day; the ✋ only behind him; unfelt → a big hot
//     take (the teller may have seen her: a warrant); felt → "MY PAYROLL!" and the cop (GRAND LARCENY)
//   • 👛 the dropped-wallet bit: a finder's fee (hot) — or "a pickle with a zipper" and a cop (FRAUD)
//   • 🍼 a kid near → SHE says no (the con, the envelope, the drawer); 🕯️ Shabbos → none of it
// Pictures (ROBBERY_PICS=1): 3d/docs/qa/robbery-l2-<what>-<side>.png at 844×390 + 390×844.
const path = require("path");
const W = require("../lib/qawatch.js");
const PICS = process.env.ROBBERY_PICS === "1";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "robbery2",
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
    const g = t.game, RB = `ctx.rob.debug`;
    const st = () => t.L(`__lulu3d.state`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden").map(b => b.textContent)`);
    const pickOpt = re => t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden").find(b => ${re}.test(b.textContent)); if (b) b.click(); return !!b; })()`);
    const waitOpt = (re, what) => t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => b.offsetParent && b.style.visibility !== "hidden" && ${re}.test(b.textContent))`, what, 15000);
    const pic = async what => {
      if (!PICS) return;
      for (const [w, h, side] of [[390, 844, "up"], [844, 390, "side"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); await t.page.screenshot({ path: path.join(DIR, `robbery-l2-${what}-${side}.png`) }); console.log("   · shot", what, side); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const toFoot = async () => { for (let i = 0; i < 60 && await st() !== "footRun"; i++) { if (await t.L(`!!document.querySelector("#dialog.open") && ![...document.querySelectorAll("#dialog .opt")].some(b => b.offsetParent)`)) await t.tap(0); else await t.frames(4); } return (await st()) === "footRun"; };
    const endChase = async () => { await g(`(ctx.foot.chasing && ctx.foot.dropChase(), true)`); await t.until(`!__lulu3d.ctx.foot.chasing && !__lulu3d.ctx.foot.debug.F.chase`, "the chase over (he walked off)", 15000); };
    await W.install(t);
    await t.L(`(window.__ev = [], import("./js/core/ctx.js").then(m => { for (const e of ["rob:job", "rob:caught", "rob:seized", "storefronts:breakin"]) m.on(e, d => window.__ev.push(e + ":" + JSON.stringify(d))); return true; }))`);
    const ev = () => t.L(`window.__ev.slice()`);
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
    await g(`(${RB}.RB.force.hour = 11, ${RB}.RB.force.kidsLeave = 0, ${RB}.RB.force.envelope = false, true)`);

    // ══ 1. 🥖 THE BAKERY'S TILL ══
    const t7 = await g(`ctx.rob.debug.R.tillNow("bakery", 7, null)`), t11 = await g(`ctx.rob.till("bakery", "bakery@midwood")`);
    t.check(`🥖 the bakery's till fills in the MORNING (7 am ${t7} < 11 am ${t11})`, t7 < t11 && t11 >= 30);
    await g(`(() => { const sp = ctx.town.spot("bakery"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 0.3, 0.05, sp.z + sp.nz * 0.3); F.phase = "walk"; return true; })()`);
    await t.frames(4);
    await g(`ctx.shops.enterShop("bakery")`);
    const inBakery = await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "shopsBakery" && !!__interiors.room.data.robTill`, "the bakery + its register", 60000);
    t.check("🥖 into the bakery: a register on the counter", inBakery);
    if (inBakery) {
      await t.until(`!__interiors.room.data.robFamily || !!__interiors.room.data.robFamily.done`, "any kid's family gone", 30000);
      await t.frames(40);
      await g(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "robTill"); rt.lulu.obj.position.set(h.x, 0, h.z + 0.35); return true; })()`);
      await t.frames(6);
      await g(`(() => { const rt = __interiors.room; rt.use(rt.hots.find(x => x.id === "robTill")); return true; })()`);
      t.check("✋ the same till menu (case · sneak · talk · note · not now)", await waitOpt(`/Look at the till/`, "the menu") && (await opts()).length === 5);
      await pic("bakery-menu");
      await g(`(${RB}.RB.force.roll = false, true)`);
      await pickOpt(`/back to turn/`); await t.until(`!!__interiors.room.mode && __interiors.room.data.robTill.want === 1`, "the play", 8000); await W.fists(t);
      await t.until(`__lulu3d.ctx.rob.hot > 0`, "the take", 12000);
      t.check(`🔥 the bakery sneak: +${await g(`ctx.rob.hot`)} hot`, await g(`ctx.rob.hot`) > 0 && (await ev()).some(e => /rob:job:.*bakery@midwood.*"way":"sneak"/.test(e)));
      await t.frames(60);
      await g(`(__interiors.room.leave(), true)`);
      t.check("…back out on the street", await toFoot());
    }

    // ══ 2. 🚓 CAUGHT IS A SCENE ══
    const catchMe = async charges => { await g(`(() => { const me = ctx.foot.pos; ctx.foot.startChase({ x: me.x + 0.6, z: me.z }, { charges: ${JSON.stringify(charges)} }); return true; })()`); };
    await g(`(${RB}.RB.force.roll = false, ${RB}.RB.force.caught = null, true)`);
    await catchMe(["THEFT FROM A TILL"]);
    t.check(`🚓 his hand on her shoulder: the scene ASKS (${(await waitOpt(`/Twist free/`, "the caught scene"), await opts()).join(" · ")})`, (await opts()).length === 4 && (await opts()).some(o => /kugel/.test(o)) && (await opts()).some(o => /quietly/.test(o)));
    await pic("caught");
    await pickOpt(`/Twist free/`);
    t.check("🏃 his hand on her shoulder → the scene → she twists free: the chase goes on (no arrest)", await t.until(`__lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "caughtRun" && l.ok)`, "the run", 15000) && await st() === "footRun");
    t.check("…he's shaken off a moment, still after her", await g(`ctx.foot.chasing && ctx.foot.debug.F.chase.holdT > 0`));
    await endChase();
    // talk → the hot money goes "as evidence", she walks
    await g(`(${RB}.addHot(25), ${RB}.RB.force.caught = 2, true)`);
    const hot0 = await g(`ctx.rob.hot`);
    await catchMe(["PICKPOCKETING"]);
    t.check(`🗣️ talk: he takes the hot money (${hot0}) and lets her go`, await t.until(`__lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "caughtTalk" && l.ok)`, "the talk", 15000) && await t.until(`!__lulu3d.ctx.foot.chasing || __lulu3d.ctx.foot.debug.F.chase.giveUp > 0`, "he walks off", 8000));
    t.check("…the purse is empty, no arrest", await g(`ctx.rob.hot`) === 0 && await st() === "footRun");
    await endChase();
    // a chase that isn't hers (a traffic warrant): law's arrest as always, no scene
    t.check("🔒 another feature's foot arrest isn't touched", await g(`import("./js/features/robbery/caught.js").then(M => !M.caughtDebug.mine(["SPEEDING"]) && M.caughtDebug.mine(["BURGLARY (BREAKING & ENTERING)"]))`));

    // ══ 3. 👛 THE DROPPED-WALLET BIT ══
    await t.until(`(__lulu3d.ctx.homes.crowd().walkers | 0) > 4`, "people on the sidewalks", 20000);
    const near = `(() => { const me = ctx.foot.pos; for (let r = 10; r <= 300; r += 10) { const m = ctx.homes.pedNear(me.x, me.z, r, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type)); if (m) return m; } return null; })()`;
    // (the crowd is seeded: walk up to the nearest grown-up out on the street first — part 1's way)
    for (let i = 0; i < 6 && !(await g(`!!${near}`)); i++) { await g(`(() => { const me = ctx.foot.pos, C = ctx.homes.debug.CR; let b = null, bd = 1e9; for (const p of C.peds) { if (!p.out || p.kind !== "walker" || !["man", "woman", "shopper", "bochur"].includes(p.type)) continue; const d = Math.hypot(p.x - me.x, p.z - me.z); if (d < bd) { bd = d; b = p; } } if (!b) return false; const F = ctx.foot.debug.F; F.pos.set(b.x - Math.sin(b.h) * 6, 0.05, b.z - Math.cos(b.h) * 6); F.phase = "walk"; return true; })()`); await t.frames(20); }
    const toMark = `(() => { const m = ${near}; if (!m) return null; const F = ctx.foot.debug.F; F.pos.set(m.x - Math.sin(m.h) * 1.1, 0.05, m.z - Math.cos(m.h) * 1.1); F.phase = "walk"; return m; })()`;
    // (no kid of the town's happens to pass while the con is looked at: the rule about kids has its own check below)
    await g(`(${RB}.RB.force.roll = false, window.__nearC = ctx.homes.near, ctx.homes.near = () => [], true)`);
    const hc = await g(`ctx.rob.hot`);
    const c1 = await g(`(() => { const m = ${toMark}; return m ? import("./js/features/robbery/pocket.js").then(M => M.con(m)) : "none"; })()`);
    t.check(`👛 "you dropped this!" → a finder's fee, hot (${c1}, +${await g(`ctx.rob.hot`) - hc})`, c1 === "paid" && await g(`ctx.rob.hot`) > hc);
    await t.frames(20); await pic("con");
    await g(`(${RB}.RB.force.roll = true, ${RB}.RB.force.react = "cop", true)`);
    const c2 = await g(`(() => { const m = ${toMark}; return m ? import("./js/features/robbery/pocket.js").then(M => M.con(m)) : "none"; })()`);
    t.check(`🥒 seen through ("a pickle with a zipper") → a cop (${c2})`, c2 === "cop" && await t.until(`__lulu3d.ctx.foot.chasing && (__lulu3d.ctx.foot.debug.F.chase.charges || []).includes("FRAUD (THE DROPPED WALLET)")`, "the cop", 10000));
    await endChase();
    await g(`(${RB}.RB.force.react = null, ctx.homes.near = window.__nearC, true)`);
    // the ✋ behind someone now ASKS (lift · the wallet bit · not now)
    await g(toMark); await t.frames(2);
    const lab = await g(`import("./js/features/robbery/pocket.js").then(M => M.pocketSpot.pos() ? M.pocketSpot.label() : "")`);
    if (lab) { await g(`import("./js/features/robbery/pocket.js").then(M => (M.pocketSpot.act(), true))`); t.check(`✋ behind a passer-by the ✋ asks: ${(await waitOpt(`/dropped/`, "the menu"), await opts()).join(" · ")}`, (await opts()).some(o => /Lift/.test(o)) && (await opts()).some(o => /dropped/.test(o))); await pickOpt(`/Not now/`); await t.frames(10); }

    // ══ 4. 💼 THE FAT ENVELOPE ══
    await g(`(${RB}.RB.force.envelope = true, ${RB}.RB.force.roll = false, ${RB}.RB.force.teller = true, true)`);
    await g(`(() => { const sp = ctx.town.spot("bank"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 8, 0.05, sp.z + sp.nz * 8); F.phase = "walk"; return true; })()`);
    const E = `Promise.resolve(ctx.rob.debug.env)`;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze(true)), true)`);
    t.check("💼 a man in a suit walks out of the bank", await t.until(`!!__lulu3d.ctx.rob.debug.env.EV.man`, "the man", 20000));
    // (a few steps down the sidewalk, away from the bank's door ✋ — then he holds still for the checks)
    await g(`(() => { const M = ctx.rob.debug.env.EV.man, o = M.p.obj.position; o.x += M.ux * 9; o.z += M.uz * 9; M.left = 999; M.hold = true; return true; })()`);
    await g(`(${RB}.RB.force.envelope = false, true)`);
    // up behind him
    await g(`${E}.then(D => { const M = D.EV.man, o = M.p.obj.position, F = ctx.foot.debug.F; F.pos.set(o.x - M.ux * 1.0, 0.05, o.z - M.uz * 1.0); F.phase = "walk"; return true; })`);
    await t.frames(2);
    const elab = await g(`import("./js/features/robbery/envelope.js").then(M => M.envelopeSpot.pos() ? M.envelopeSpot.label() : "")`);
    t.check(`✋ close behind him: "${elab}"`, /fat envelope/.test(elab));
    await pic("envelope-behind");
    const front = await g(`${E}.then(D => { const M = D.EV.man, o = M.p.obj.position, F = ctx.foot.debug.F; F.pos.set(o.x + M.ux * 1.0, 0.05, o.z + M.uz * 1.0); return import("./js/features/robbery/envelope.js").then(X => X.envelopeSpot.pos() ? "lift" : "no"); })`);
    t.check(`…face to face, no (${front})`, front === "no");
    // 🍼 a kid near him → she won't
    await g(`(window.__near0 = ctx.homes.near, ctx.homes.near = () => [{ top: 1.1, look: "kid" }], true)`);
    const k1 = await g(`${E}.then(D => D.lift())`);
    t.check(`🍼 a kid near him → "Not in front of the kid." (${k1}) — nothing taken`, k1 === "kid");
    const k2 = await g(`(() => { const m = ${near}; return m ? import("./js/features/robbery/pocket.js").then(M => M.con(m)) : "kid"; })()`);
    t.check(`🍼 …the wallet bit too (${k2})`, k2 === "kid");
    await g(`(ctx.homes.near = window.__near0, true)`);
    // the job
    await g(`${E}.then(D => { const M = D.EV.man; M.done = false; const o = M.p.obj.position, F = ctx.foot.debug.F; F.pos.set(o.x - M.ux * 1.0, 0.05, o.z - M.uz * 1.0); return true; })`);
    const he = await g(`ctx.rob.hot`);
    await g(`(window.__near1 = ctx.homes.near, ctx.homes.near = () => [], true)`);       // (no kid by the bank for this one — the rule's own check is above)
    const e1 = await g(`${E}.then(D => D.lift())`);
    await g(`(ctx.homes.near = window.__near1, true)`);
    const big = (await g(`ctx.rob.hot`)) - he;
    t.check(`💼 unfelt → the payroll, hot (${e1}, +${big}) — a BIG job`, /kept/.test(e1) && big >= Math.min(300, 400 - he) - 1);
    t.check("👁️ …and the teller saw her: a warrant (GRAND LARCENY)", await g(`ctx.law.warrants.includes("GRAND LARCENY (THE ENVELOPE)")`));
    t.check("📅 once a day: he won't come out again today", await g(`${E}.then(D => (ctx.rob.debug.RB.force.envelope = null, !D.due()))`));
    await t.frames(40); await pic("envelope-taken");
    // felt
    await g(`${E}.then(D => { D.despawn(); return true; })`);
    await g(`(${RB}.RB.force.envelope = true, ${RB}.RB.force.roll = true, true)`);
    await t.until(`!!__lulu3d.ctx.rob.debug.env.EV.man`, "the man again (forced)", 20000);
    await g(`(() => { const M = ctx.rob.debug.env.EV.man, o = M.p.obj.position; o.x += M.ux * 9; o.z += M.uz * 9; M.left = 999; M.hold = true; return true; })()`);
    await g(`(${RB}.RB.force.envelope = false, true)`);
    await g(`${E}.then(D => { const M = D.EV.man, o = M.p.obj.position, F = ctx.foot.debug.F; F.pos.set(o.x - M.ux * 1.0, 0.05, o.z - M.uz * 1.0); return true; })`);
    await g(`(window.__near1 = ctx.homes.near, ctx.homes.near = () => [], true)`);
    const e2 = await g(`${E}.then(D => D.lift())`);
    await g(`(ctx.homes.near = window.__near1, true)`);
    t.check(`📢 felt → "MY PAYROLL!" (${e2})`, e2 === "felt");
    await t.frames(10); await pic("envelope-felt");
    await g(`(ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.freeze(false), true)`);
    t.check("🚓 the cop on the beat: GRAND LARCENY", await t.until(`__lulu3d.ctx.foot.chasing && (__lulu3d.ctx.foot.debug.F.chase.charges || []).includes("GRAND LARCENY (THE ENVELOPE)")`, "the cop", 10000));
    await endChase();
    await g(`${E}.then(D => { D.despawn(); return true; })`);

    // ══ 5. 🌙 AFTER HOURS: THE DRAWER ══
    await g(`(${RB}.S.hot = 0, true)`);       // (the envelope can fill the purse to its cap — then a take "doesn't fit")
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T03:00"), true))`);
    await g(`(ctx.storefronts.debug.refresh && ctx.storefronts.debug.refresh(), ${RB}.RB.force.hour = 3, true)`); await t.frames(4);
    const shut = await g(`ctx.storefronts.fronts().filter(f => f.state === "closed").map(f => f.id)`);
    t.check(`3 am: shops are shut (${shut.length})`, shut.length >= 2);
    const BI = `ctx.storefronts.debug.BI`;
    const inBack = async (fid, alarm) => {
      const b = await g(`ctx.storefronts.breakIn.backAt(ctx.storefronts.debug.F.list.find(f => f.id === ${JSON.stringify(fid)}))`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${b.x}, 0.05, ${b.z}); F.phase = "walk"; return true; })()`); await t.frames(6);
      await g(`(${BI}.force = ${alarm}, ctx.storefronts.debug.backSpot.act(), true)`); await W.lock(t);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && !!__interiors.room.hots.find(h => h.id === "robDrawer")`, "inside, the drawer", 60000);
    };
    if (shut.length >= 2) {
      t.check("🌙 in through the back: a register on the dark counter + ✋ 🧾 The drawer", await inBack(shut[0], false));
      await g(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "robDrawer"); rt.lulu.obj.position.set(h.x, 0, h.z - 0.3); return true; })()`);
      await t.frames(6);
      await g(`(() => { const rt = __interiors.room; rt.use(rt.hots.find(x => x.id === "robDrawer")); return true; })()`);
      t.check(`✋ the drawer ASKS (${(await waitOpt(`/quietly/`, "the drawer menu"), await opts()).join(" · ")})`, (await opts()).length === 3);
      await pic("drawer-menu");
      await g(`(${RB}.RB.force.roll = false, true)`);
      const hd = await g(`ctx.rob.hot`);
      await pickOpt(`/quietly/`); await t.until(`!!__interiors.room.mode`, "the play", 8000); await W.fists(t);
      await t.until(`__lulu3d.ctx.rob.hot > ${hd}`, "the drawer's take", 12000);
      t.check(`🤫 quietly: +${await g(`ctx.rob.hot`) - hd} hot, no alarm`, await g(`ctx.rob.hot`) > hd && !(await g(`ctx.storefronts.breakIn.inside().alarm`)));
      await t.frames(30); await pic("drawer-quiet");
      const again = await g(`import("./js/features/robbery/breakin.js").then(M => M.breakinDebug.drawerMenu(__interiors.room, ${JSON.stringify(shut[0])}, 0))`);
      t.check(`…once a shop a day: the second try finds it empty (${again})`, again === "empty");
      await g(`(__interiors.room.leave(), true)`);
      await toFoot();
      t.check("…out the back, no alarm: no cop", !(await g(`ctx.foot.chasing`)));
      // forced: always loud → the cop on the step, BURGLARY → the caught scene (go quietly → the arrest)
      t.check("🔨 another shop", await inBack(shut[1], false));
      const hf = await g(`ctx.rob.hot`);
      await g(`(import("./js/features/robbery/breakin.js").then(M => M.breakinDebug.drawerMenu(__interiors.room, ${JSON.stringify(shut[1])}, 1)).then(v => { window.__f1 = v; }), true)`);
      await t.until(`!!__interiors.room.mode`, "the play", 8000); await W.fists(t, 3); await t.until(`!!window.__f1`, "the box open", 12000); const f1 = await g(`window.__f1`);
      t.check(`🔨 the cash box forced (${f1}): more (+${await g(`ctx.rob.hot`) - hf}), and the alarm rings`, f1 === "force" && await g(`ctx.storefronts.breakIn.inside().alarm`) && (await ev()).some(e => /storefronts:breakin:.*"phase":"alarm"/.test(e)));
      await pic("drawer-alarm");
      await g(`(__interiors.room.leave(), true)`);
      await toFoot();
      t.check("🚓 the cop on the step (BURGLARY)", await t.until(`__lulu3d.ctx.foot.chasing`, "the cop", 10000));
      // the honest cop and the bribe → BRIBING on the sheet → the arrest
      await g(`(${RB}.RB.force.caught = 1, ctx.underworld && ctx.underworld.debug && ctx.underworld.debug.UW && (ctx.underworld.debug.UW.force = {}), true)`);
      await g(`(() => { const ch = ctx.foot.debug.F.chase, me = ctx.foot.pos; ch.p.obj.position.set(me.x + 0.5, 0.05, me.z); return true; })()`);
      const arrested = await t.until(`__lulu3d.state === "lawArrest" || __lulu3d.state === "lawJail"`, "the arrest", 25000);
      const cp = await g(`ctx.rob.debug.RB.log.filter(l => l.ev === "caughtBribe").map(l => JSON.stringify(l)).join(" ")`);
      t.check(`🍩 the kugel fund (${cp || "—"}) → the arrest`, arrested && /caughtBribe/.test(cp));
      t.check("📣 rob:caught told the world what she chose", (await ev()).filter(e => /^rob:caught/.test(e)).length >= 3);
    }

    // ══ 6. 🕯️ SHABBOS ══
    await g(`(${RB}.RB.force.holy = true, ${RB}.RB.force.envelope = true, true)`);
    t.check("🕯️ Shabbos: robbery's off — no envelope man, no drawer, no con", await g(`!ctx.rob.live`) && await g(`import("./js/features/robbery/envelope.js").then(M => M.envelopeSpot.pos() === null)`));
    await g(`(${RB}.RB.force.holy = null, ${RB}.RB.force.envelope = null, ${RB}.RB.force.roll = null, ${RB}.RB.force.caught = null, true)`);
    // court
    t.check("⚖️ court has the new charges' lines", await g(`import("./js/features/law/data.js").then(L => ["GRAND LARCENY (THE ENVELOPE)", "FRAUD (THE DROPPED WALLET)"].every(k => L.CHARGE_DIALOGUE.some(d => d.key === k) && L.CHARGE_COURT.some(d => d.key === k)))`));
  },
};
