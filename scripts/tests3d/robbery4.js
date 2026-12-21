// 🦹 ROBBERY, LANDING 4, played (features/robbery — ci/robbery, roadmap 73). In Midwood with careers' family on:
//   • 🐟 a freelancer's job on the family's block → a man in a tracksuit comes to collect the Don's share from her HOT purse:
//     pay · pay + the Don fences the rest (70 on the coin) · refuse (the family notices: heat) — refuse twice and the third
//     job on the block, the nephews take the whole purse
//   • a job off the block: nobody comes · a MEMBER owes nothing: 📱 the Capo's offer of the day → "📞 Take the job" → it rides
//     on her next job (the tip: more, the family's cut; the driver: no cop on the beat); Aunt Frumie fences on the phone (80)
//   • 👀 a friend on lookout (partners'): lower risk; they spot the cop first → no cop on the beat
// Pictures (ROBBERY_PICS=1): 3d/docs/qa/robbery-l4-<what>-<side>.png at 844×390 + 390×844.
const path = require("path");
const W = require("../lib/qawatch.js");
const PICS = process.env.ROBBERY_PICS === "1";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "robbery4",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: PICS ? 2 : 1,
  fast: !PICS,
  query: "&enable=town,law,atmos,world,day,perks,seasons,react,underworld,homes,storefronts,shops,careers,robbery",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game, RB = `ctx.rob.debug`;
    const st = () => t.L(`__lulu3d.state`);
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden").map(b => b.textContent)`);
    const pickOpt = re => t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden").find(b => ${re}.test(b.textContent)); if (b) b.click(); return !!b; })()`);
    const waitOpt = (re, what) => t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => b.offsetParent && b.style.visibility !== "hidden" && ${re}.test(b.textContent))`, what, 15000);
    const pic = async what => {
      if (!PICS) return;
      for (const [w, h, side] of [[390, 844, "up"], [844, 390, "side"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); await t.page.screenshot({ path: path.join(DIR, `robbery-l4-${what}-${side}.png`) }); console.log("   · shot", what, side); }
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

    const near = `(() => { const me = ctx.foot.pos; for (let r = 10; r <= 300; r += 10) { const m = ctx.homes.pedNear(me.x, me.z, r, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type) && ctx.rob.debug.fair(p)); if (m) return m; } return null; })()`;
    const toMark = `(() => { const m = ${near}; if (!m) return null; const F = ctx.foot.debug.F; F.pos.set(m.x - Math.sin(m.h) * 1.1, 0.05, m.z - Math.cos(m.h) * 1.1); F.phase = "walk"; return m; })()`;
    const D = `ctx.careers.debug`, FAM = `ctx.rob.debug.fam`;
    const turfAt = async () => { const f = await g(`(() => { const f = ctx.careers.debug.mafia.MF.front; return f ? { x: f.x, z: f.z } : null; })()`); return f; };
    // a job on the spot she stands: the dropped-wallet bit on the nearest grown-up who walks by (forced to work)
    const conHere = async (x, z) => {
      for (let i = 0; i < 8; i++) {
        // (walk up to the nearest grown-up on the right side of the block's edge — the crowd draws only near her)
        await g(`(() => { const T = !!ctx.careers.family.turf("midwood", ${x}, ${z}), C = ctx.homes.debug.CR; let b = null, bd = 1e9; for (const p of C.peds) { if (!p.out || p.kind !== "walker" || !["man", "woman", "shopper", "bochur"].includes(p.type)) continue; if (!!ctx.careers.family.turf("midwood", p.x, p.z) !== T) continue; const d = Math.hypot(p.x - ${x}, p.z - ${z}); if (d < bd) { bd = d; b = p; } } const F = ctx.foot.debug.F; if (b) F.pos.set(b.x - Math.sin(b.h) * 5, 0.05, b.z - Math.cos(b.h) * 5); else F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; return true; })()`); await t.frames(20);
        const r = await g(`(() => { const me = ctx.foot.pos; const T = ctx.careers.family.turf("midwood", ${x}, ${z}); let m = null; for (let r = 20; r <= 200 && !m; r += 20) m = ctx.homes.pedNear(me.x, me.z, r, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type) && ctx.rob.debug.fair(p) && (!T || !!ctx.careers.family.turf("midwood", p.x, p.z)) && (T || !ctx.careers.family.turf("midwood", p.x, p.z))); if (!m) return "none"; const F = ctx.foot.debug.F; F.pos.set(m.x - Math.sin(m.h) * 1.1, 0.05, m.z - Math.cos(m.h) * 1.1); return import("./js/features/robbery/pocket.js").then(M => M.con(m)); })()`);
        if (r !== "none") return r;
      }
      return "none";
    };
    if (PICS) await g(`(${RB}.RB.force.linger = 12, true)`);
    await g(`(${RB}.RB.force.hour = 14, ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze(true)), true)`);
    await t.until(`!!(__lulu3d.ctx.careers && __lulu3d.ctx.careers.debug.mafia.MF.front)`, "the family's front (the herring shop)", 30000);
    await g(`(() => { const s = ${D}.S(); delete s.n.famTalked; delete s.n.famNoticed; delete s.tries.famOffer; ${D}.quit("mafia"); return true; })()`);
    t.check("🐟 careers' family is up (ctx.careers.family), she's not in it", await g(`!!ctx.careers.family && !ctx.careers.family.member()`));
    const front = await turfAt();
    t.check(`🐟 the block around the herring shop is the family's turf`, !!front && await g(`!!ctx.careers.family.turf("midwood", ${front.x}, ${front.z})`));

    // ══ 1. 🐟 THE COLLECTOR ══
    await g(`(${RB}.RB.force.roll = false, ${RB}.addHot(60), true)`);
    await t.until(`(__lulu3d.ctx.homes.crowd().walkers | 0) > 4`, "people on the sidewalks", 20000);
    const c1 = await conHere(front.x + 6, front.z + 6);
    t.check(`🎭 a job on the family's block (${c1})`, c1 === "paid");
    t.check("…careers is told it's handled (no second notice)", (await ev()).some(e => /rob:job:.*"way":"con".*"noticed":true/.test(e)));
    // pay
    await g(`(${RB}.RB.force.fam = null, true)`);
    t.check("🕴️ a man in a tracksuit falls into step: the Don's share (it ASKS)", await waitOpt(`/Don's share/`, "the collector") && (await opts()).length === 3);
    if (PICS) { await t.frames(4); await pic("collector"); }
    const hp = await g(`ctx.rob.hot`);
    await pickOpt(`/Don's share/`);
    await t.until(`__lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "famPaid")`, "paid", 10000);
    const owe = await g(`ctx.rob.debug.RB.log.filter(l => l.ev === "famPaid").pop().owe`);
    t.check(`🐟 paid: ${owe} out of the HOT purse (${hp} → ${await g(`ctx.rob.hot`)}), the wallet untouched`, owe > 0 && await g(`ctx.rob.hot`) === hp - owe);
    await t.until(`!__lulu3d.ctx.rob.debug.fam.FS.man`, "he walks off", 10000);
    // pay + fence
    await g(`(${RB}.RB.force.fam = 1, true)`);
    const W0 = await coins(); const hf = await g(`ctx.rob.hot`);
    const c2 = await conHere(front.x - 6, front.z + 4);
    await t.until(`__lulu3d.ctx.rob.debug.RB.log.filter(l => l.ev === "famPaid").length >= 2`, "paid + fenced", 20000);
    const back = (await coins()) - W0;
    t.check(`🐟 pay + the Don fences the rest (${c2}): +${back} clean coins, the purse empty — better than Velvel's 60 (careers' 70 on the coin)`, back > 0 && await g(`ctx.rob.hot`) === 0);
    await t.until(`!__lulu3d.ctx.rob.debug.fam.FS.man`, "he walks off", 10000);
    // refuse ×2 → the nephews
    await g(`(${RB}.RB.force.fam = 2, true)`);
    const heat0 = await g(`ctx.underworld.heat`);
    for (let k = 0; k < 2; k++) {
      await conHere(front.x + 3 * k, front.z - 5);
      await t.until(`__lulu3d.ctx.rob.debug.RB.log.filter(l => l.ev === "famRefused").length >= ${k + 1}`, "refused", 20000);
      await t.until(`!__lulu3d.ctx.rob.debug.fam.FS.man`, "he walks off", 10000);
    }
    t.check(`🙅 refused twice: the family noticed (heat ${heat0} → ${await g(`ctx.underworld.heat`)}, Aunt Frumie's text)`, await g(`ctx.underworld.heat`) > heat0 && await g(`${D}.S().n.famNoticed >= 2`));
    await g(`${RB}.addHot(50)`);
    await conHere(front.x - 4, front.z - 6);
    t.check("👊 the third job on the block: the nephews take the whole hot purse (cartoon)", await t.until(`__lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "famNephews")`, "the nephews", 20000) && await g(`ctx.rob.hot`) === 0);
    if (PICS) { await t.frames(2); await pic("nephews"); await g(`(${RB}.RB.force.linger = 0, true)`); }
    await t.until(`!__lulu3d.ctx.rob.debug.fam.FS.man`, "they walk off", 10000);
    // off the block: nobody comes
    const sp = await g(`(() => { const s = ctx.town.spot("bakery"); return { x: s.x + s.nx * 3, z: s.z + s.nz * 3 }; })()`);
    const offTurf = await g(`!ctx.careers.family.turf("midwood", ${sp.x}, ${sp.z})`);
    if (offTurf) {
      const n0 = await g(`ctx.rob.debug.RB.log.filter(l => /^fam/.test(l.ev)).length`);
      await conHere(sp.x, sp.z); await t.frames(PICS ? 200 : 120);
      t.check("🚶 a job off the family's block: nobody comes", await g(`ctx.rob.debug.RB.log.filter(l => /^fam/.test(l.ev)).length`) === n0 && !(await g(`!!${FAM}.FS.man || !!${FAM}.FS.due`)));
    }

    // ══ 2. 🕴️ A MEMBER: the Capo's offer, the tip, the driver, Aunt Frumie's fence ══
    await g(`(() => { ${D}.hire("mafia"); ${D}.S().roles.mafia.rank = 3; delete ${D}.S().tries.famOffer; return true; })()`);
    t.check("🕴️ she's family now (rank 3)", await g(`ctx.careers.family.member() && ctx.careers.family.rank() === 3`));
    const row = await g(`ctx.rob.debug.PIN.find(r => r.id === "famOffer").html()`);
    t.check(`📱 Messages › Hot money: the Capo's offer of the day + 📞 Take the job`, /Take the job/.test(row));
    await g(`(ctx.rob.debug.PIN.find(r => r.id === "famOffer").act(), true)`);
    const plan = await g(`${FAM}.S().plan && ${FAM}.S().plan.kind`);
    // (ci/limits, golden rule 14 › No hard limits: the Capo always has something — careers marks the day, and a second job the same
    //  day is HOTTER: Aunt Frumie says so and the underworld's heat goes up. Was: "one offer a day", then nothing.)
    const again = await g(`(() => { const o = ctx.careers.family.offer(); return o ? { again: o.again, heat: o.heat, line: /AGAIN today/.test(o.line) } : null; })()`);
    t.check(`📞 taken: today's job is "${plan}" — careers marks the day; the Capo's next offer today is hotter, and SAID (${JSON.stringify(again)})`, !!plan && !!again && again.again >= 1 && again.heat > 0 && again.line);
    // the plan rides on the next job: force it to a tip and a driver to see both
    await g(`(${FAM}.S().plan = { kind: "tip", day: (d => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate())(new Date()) }, true)`);
    const hb = await g(`ctx.rob.hot`);
    await conHere(sp.x, sp.z);
    const fp = await g(`ctx.rob.debug.RB.log.filter(l => l.ev === "famPlan").pop()`);
    t.check(`💡 the Capo's tip: the take ${fp && fp.gross} (× ${1.3}), the family's fifth off it → ${fp && fp.take} hot`, !!fp && fp.kind === "tip" && fp.take < fp.gross && (await g(`ctx.rob.hot`)) - hb === fp.take);
    t.check("🕴️ a member owes no tribute", !(await g(`!!${FAM}.FS.due || !!${FAM}.FS.man`)));
    await g(`(${FAM}.S().plan = { kind: "driver", day: (d => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate())(new Date()) }, ${RB}.RB.force.roll = true, ${RB}.RB.force.react = "cop", true)`);
    await g(`(${RB}.addHot(5), true)`);
    // the driver: a job with a cop call → Mottel round the corner, no cop on the beat (the con seen through calls a cop)
    await g(`(${RB}.RB.force.roll = false, true)`); await conHere(sp.x, sp.z);       // (the plan rides on a job with a take)
    await g(`(${RB}.RB.force.roll = true, true)`); await conHere(sp.x, sp.z);
    t.check("🚗 the Capo's driver: \"Get in.\" — no cop on the beat", await g(`ctx.rob.debug.RB.log.some(l => l.ev === "escaped")`) && !(await g(`!!ctx.rob.debug.RB.outside || ctx.foot.chasing`)));
    await g(`(${RB}.RB.force.react = null, true)`);
    // Aunt Frumie
    await g(`(${RB}.addHot(40), true)`);
    const W1 = await coins(), h40 = await g(`ctx.rob.hot`);
    const frow = await g(`ctx.rob.debug.PIN.find(r => r.id === "famFence").html()`);
    await g(`(ctx.rob.debug.PIN.find(r => r.id === "famFence").act(), true)`);
    t.check(`🧶 Aunt Frumie fences for family on the phone: ${h40} → +${(await coins()) - W1} (80 on the coin)`, /Aunt Frumie/.test(frow) && (await coins()) - W1 === Math.floor(h40 * 0.8) && await g(`ctx.rob.hot`) === 0);
    await g(`(${D}.quit("mafia"), true)`);

    // ══ 3. 👀 A FRIEND ON LOOKOUT (partners') ══
    await g(`(window.__pl = ctx.partners && ctx.partners.lookout, window.__pc = ctx.partners && ctx.partners.cover, ctx.partners = ctx.partners || {}, ctx.partners.lookout = () => ({ uid: "friend" }), ctx.partners.cover = k => "Gitty", true)`);
    const r0 = await g(`(ctx.partners.lookout = () => null, ctx.rob.debug.riskNow(0.3, null, 0))`);
    const r1 = await g(`(ctx.partners.lookout = () => ({ uid: "friend" }), ctx.rob.debug.riskNow(0.3, null, 0))`);
    t.check(`👀 a friend keeping watch: the risk drops (${r0.toFixed(2)} → ${r1.toFixed(2)})`, r1 < r0);
    await g(`(${RB}.RB.force.roll = true, ${RB}.RB.force.react = "cop", true)`);
    const n1 = await g(`ctx.rob.debug.RB.log.filter(l => l.ev === "escaped").length`);
    await conHere(sp.x, sp.z);
    t.check("🫢 the lookout spots the cop first — no cop on the beat", await g(`ctx.rob.debug.RB.log.filter(l => l.ev === "escaped").length`) === n1 + 1 && !(await g(`!!ctx.rob.debug.RB.outside || ctx.foot.chasing`)));
    await g(`(ctx.partners.lookout = window.__pl, ctx.partners.cover = window.__pc, ${RB}.RB.force.roll = null, ${RB}.RB.force.react = null, ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.freeze(false), true)`);

    // ══ 4. 🕯️ SHABBOS ══
    await g(`(${RB}.RB.force.holy = true, true)`);
    t.check("🕯️ Shabbos: nothing (no collector, no offer row)", await g(`!ctx.rob.live && ctx.rob.debug.PIN.every(r => !r.html())`));
    await g(`(${RB}.RB.force.holy = null, true)`);
  },
};
