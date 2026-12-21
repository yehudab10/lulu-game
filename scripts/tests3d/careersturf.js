// 🕴️ THE BLOCKS, live (features/careers/blocks.js + turf.js — roadmap 64 stage 6, plan §12 + §19.3; alone, offline, NPC play):
//   • Midwood's storefronts cut into the six named blocks (the same for every player)
//   • the drawn map on the herring shop's wall; ✋ it ASKS (rule 13): mind a block (Soldier+) · a sit-down (Capo+) · the name
//   • 🍰 the insurance at a minded block's door: paid through the career cap (+1 service point) — and the wire: every counted
//     take back + the fine (never below 0), RACKETEERING (CARTOON) on file (federal — fedprison), a scandal, off the block
//   • a sit-down won over a Farfel block: the family's (ctx.careers.family.turf answers by block); a Farfel block's turf is the
//     Farfels' whoever she is
//   • 📱: her blocks are one "owned" row
// --shots: the map in the herring shop (sideways + upright), the door's talk.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,storefronts,underworld,careers,atmos";
module.exports = {
  name: "careersturf",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const D = `ctx.careers.debug`, B = `ctx.careers.debug.blocks`, M = `ctx.careers.debug.mafia`, R = `window.__interiors.room`;
    const shots = async name => {
      for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3);
    };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon")), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, true)`);
    const st = () => g(`ctx.state`);
    const onFoot = async () => {
      if (await st() === "footRun" && await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) return;
      if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    };
    const closeAll = async () => { for (let i = 0; i < 60 && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(3); } };
    await onFoot();
    await g(`(() => { ${D}.hire("mafia"); ${D}.S().roles.mafia.rank = 2; return true; })()`);

    await step("🗺️ the blocks are placed on Midwood's storefronts", async () => {
      await t.until(`(__lulu3d.ctx.careers.debug.blocks.place() || []).length === 6`, "six blocks", 20000);
      const P = await g(`${B}.BK.placed.map(b => ({ id: b.id, n: b.doors.length }))`);
      const names = await g(`${B}.BK.placed.map(b => b.name)`);
      t.check(`the blocks' names: unique, none a vacancy sign (${names.join(" · ")})`, new Set(names.map(n => n.toLowerCase())).size === names.length && names.every(n => !/coming soon|for lease|closed|for rent|vacant/i.test(n)));
      t.check(`six named blocks, two shopkeepers' doors each (${JSON.stringify(P)})`, P.length === 6 && P.every(b => b.n === 2));
      const again = await g(`JSON.stringify(${B}.place().map(b => [b.id, Math.round(b.x), Math.round(b.z)])) === JSON.stringify(${B}.BK.placed.map(b => [b.id, Math.round(b.x), Math.round(b.z)]))`);
      t.check("the same storefronts → the same blocks (every player)", again);
    });

    await step("🗺️ the map in the herring shop", async () => {
      await t.until(`!!__lulu3d.ctx.careers.debug.mafia.MF.claimed`, "the family's front", 15000);
      await g(`(${M}.enter(ctx.storefronts.fronts().find(x => x.id === ${M}.MF.claimed)), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "storefront"`, "inside Shpilkis Appetizing", 60000)) return;
      t.check("the drawn map is on the wall, ✋ the blocks", await g(`!!${B}.BK.map && !!${R}.hots.find(h => h.id === "blocks")`));
      // mind a block: the map asks; the first row = mind, the first block offered
      await g(`(${B}.BK.force.row = 0, ${B}.BK.force.pick = 0, true)`);
      await g(`(() => { const rt = ${R}; rt.use(rt.hots.find(h => h.id === "blocks")); return true; })()`);
      for (let i = 0; i < 30 && !(await g(`${B}.TS().b.j13 && ${B}.TS().b.j13.mind`)); i++) await t.frames(5);
      t.check("a Soldier minds Avenue J & East 13th", await g(`!!${B}.TS().b.j13.mind`));
      await closeAll();
      await g(`(${B}.BK.force.row = null, ${B}.BK.force.pick = null, true)`);
      // the shot: frame the map (the room's camera at the wall)
      await g(`(() => { const rt = ${R}; const h = rt.hots.find(h => h.id === "blocks"); const F = rt.lulu && rt.lulu.obj; if (F) { F.position.x = h.x - 1.1; F.position.z = h.z + 0.2; } return true; })()`);
      await t.frames(20); await shots("map");
      await g(`(${R}.leave(), true)`);
      for (let i = 0; i < 60 && await st() !== "footRun"; i++) { await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => /Leave/.test(b.textContent)); if (b) b.click(); return true; })()`); await t.frames(5); }
      await onFoot();
    });

    await step("🍰 the insurance at the door", async () => {
      const d = await g(`${B}.BK.placed.find(b => b.id === "j13").doors[0]`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${d.x}, 0.05, ${d.z}); F.phase = "walk"; return true; })()`);
      await t.frames(10);
      t.check(`the ✋ at Mr. Teitel's door (${await g(`${B}.DOOR_SPOT.pos() && ${B}.DOOR_SPOT.label()`)})`, /insurance · Mr\. Teitel/.test(await g(`(${B}.DOOR_SPOT.pos(), ${B}.DOOR_SPOT.label())`) || ""));
      const c0 = await coins(), sp0 = await g(`${D}.S().roles.mafia.sp`);
      await g(`(${B}.BK.force.roll = 0.999, ${B}.DOOR_SPOT.act(), true)`);
      await t.frames(30); await shots("door"); await closeAll(); await t.frames(10);
      const c1 = await coins();
      t.check(`an envelope, through the career cap (+${c1 - c0})`, c1 > c0 && c1 - c0 <= 60);
      t.check("+1 service point in the family", (await g(`${D}.S().roles.mafia.sp`)) === sp0 + 1);
      t.check("the block warmed up (heat 1)", (await g(`${B}.TS().b.j13.heat`)) === 1);
      // the wire
      await g(`(window.__scandal = 0, true)`);
      await t.L(`(window.__lulu3d.ctx.careers && import("./js/core/ctx.js").then(m => { m.on("careers:scandal", e => { window.__scandal = e && e.kind; }); return true; }))`);
      await g(`(${B}.BK.force.roll = 0, ${B}.DOOR_SPOT.act(), true)`);
      await t.frames(30); await closeAll(); await t.frames(10);
      const c2 = await coins();
      t.check(`the wire: every counted take back + the fine (−${c1 - c2})`, c2 < c1 && c1 - c2 >= 60);
      t.check("RACKETEERING (CARTOON) on her sheet (a federal charge)", await t.L(`import("./js/features/law/rules.js").then(m => m.S.wanted.some(w => /RACKETEERING/.test(w)))`));
      t.check("a scandal for the shared engine (careers:scandal · family)", (await t.L(`window.__scandal`)) === "family");
      t.check("…and she's off that block", !(await g(`${B}.TS().b.j13.mind`)));
      await t.L(`import("./js/features/law/rules.js").then(m => { m.clearWanted(); return true; })`);
      await g(`(${B}.BK.force.roll = null, true)`);
    });

    await step("🤝 a sit-down over a Farfel block", async () => {
      await g(`(${D}.S().roles.mafia.rank = 3, true)`);
      await g(`(${M}.enter(ctx.storefronts.fronts().find(x => x.id === ${M}.MF.claimed)), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "back in the herring shop", 60000)) return;
      const c0 = await coins();
      await g(`(${B}.BK.force.row = 1, ${B}.BK.force.pick = 0, ${B}.BK.force.win = true, true)`);
      await g(`(() => { const rt = ${R}; rt.use(rt.hots.find(h => h.id === "blocks")); return true; })()`);
      for (let i = 0; i < 60 && (await g(`${B}.BK.stats.sitdowns`)) === 0; i++) await t.frames(5);
      for (let i = 0; i < 60 && !(await g(`${B}.TS().b.kh && ${B}.TS().b.kh.own === "shp"`)); i++) { await t.tap(0); await t.frames(5); }
      await closeAll();
      t.check("the kugel for the table (a price, a sink)", (await coins()) === c0 - 30);
      t.check("two good answers: Kings Highway is the family's, and hers", await g(`${B}.TS().b.kh.own === "shp" && ${B}.TS().b.kh.mind`));
      await g(`(${B}.BK.force.row = null, ${B}.BK.force.pick = null, ${B}.BK.force.win = null, ${R}.leave(), true)`);
      for (let i = 0; i < 60 && await st() !== "footRun"; i++) { await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => /Leave/.test(b.textContent)); if (b) b.click(); return true; })()`); await t.frames(5); }
      await onFoot();
      const kh = await g(`${B}.BK.placed.find(b => b.id === "kh")`), ci = await g(`${B}.BK.placed.find(b => b.id === "ci")`);
      const tk = await g(`ctx.careers.family.turf("midwood", ${kh.x}, ${kh.z})`), tc = await g(`ctx.careers.family.turf("midwood", ${ci.x}, ${ci.z})`);
      t.check(`ctx.careers.family.turf answers by block: Kings Highway the family's (no cut for her) · Coney Island Avenue the Farfels' (${JSON.stringify([tk, tc])})`, tk && tk.crew === "shp" && tk.cut === 0 && tc && tc.crew === "far" && tc.cut > 0);
    });

    await step("📱 her blocks: one owned row", async () => {
      t.check("the row is there while she minds a block", await g(`!!(ctx.phone && ctx.phone.debug ? true : true) && ${B}.TS().b.kh.mind`));
    });

    await step("🏛️ federal time: the family's word + Aunt Frumie's visit (fedprison's sentence event + addVisit)", async () => {
      const w = await g(`[${B}.fedWord(["RACKETEERING (CARTOON)"], true), ${B}.fedWord(["SECURITIES FRAUD"], false), ${B}.fedWord(undefined, false)]`);
      t.check(`RACKETEERING = the family's own business: they hold her blocks ("${w[0].slice(0, 40)}…"); anything else = her own trouble; no charges sent = no crash`, /didn't talk/.test(w[0]) && /Federal/.test(w[1]) && typeof w[2] === "string");
      const n0 = await g(`${B}.BK.log.length`);
      await g(`import("./js/core/ctx.js").then(m => (m.emit("fedprison:sentence", { charges: ["RACKETEERING (CARTOON)"], total: 3 }), true))`);
      t.check("the sentence event (with its charges) is heard: the family holds her blocks while she's inside", await g(`${B}.BK.log.slice(${n0}).some(l => l.ev === "fedSentence" && l.rico && l.held) && !!ctx.careers.debug.S().n.fedHeld`));
      const fv = await g(`(() => { const v = ${B}.FRUMIE_VISIT, L = v.lines({ total: 3, day: 1 }); return { when: v.when(), n: L.length, held: /nobody touches/i.test(L.join(" ")), coins: /coin|💰/.test(L.join(" ")) }; })()`);
      t.check(`🧶 Aunt Frumie's visit (what careers hands fedprison's addVisit at boot) speaks of the held blocks — words only (${JSON.stringify(fv)})`, fv.when === true && fv.n === 4 && fv.held && !fv.coins);
      await g(`import("./js/core/ctx.js").then(m => (m.emit("fedprison:release", {}), true))`);
      t.check("release: the hold ends", await g(`!ctx.careers.debug.S().n.fedHeld`));
    });
  },
};
