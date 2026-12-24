// 🧠 PLAYED WELL (ci/paywell; features/robbery/careful.js + features/law/held.js): the careful crook's habits in the game itself.
//   • 👀 she cased the pizza till → her next job's risk there is lower, she says how it looks (never a percent), one look = one job
//   • 👗 somebody saw her: a known face — in other clothes she's hardly that girl any more, in the other town half of it
//   • 👛 the same small street job over and over thins and comes back · 🛋️ Velvel tells her to change / to lie low
//   • ⚖️ the court holds what it clawed back: dismissed → all of it, a fine with a lawyer → half, without → nothing; bail keeps it
//     there and the same charge isn't taken for twice; 🏦 the bank job's trail goes cold and the banks are hot after one
module.exports = {
  name: "careful",
  viewport: { width: 640, height: 400 },
  query: "&enable=town,law,atmos,world,perks,seasons,react,underworld,homes,robbery,heist,clothes",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    const g = t.game, RB = `ctx.rob.debug`, CF = `ctx.rob.debug.careful`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);
    const emit = (ev, d) => t.L(`import("./js/core/ctx.js").then(m => (m.emit(${JSON.stringify(ev)}, ${JSON.stringify(d)}), true))`);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`);
    t.check("🦹 ctx.rob is live, its careful half too", await g(`!!ctx.rob && ctx.rob.live && !!${CF} && !!ctx.law.escrow`));

    // ── 👀 the look first ──
    const K = "pizza@lakewood";
    const r0 = await g(`${RB}.riskNow(0.3, "${K}", 1)`);
    await g(`(${CF}.caseDone("${K}"), true)`);
    const r1 = await g(`${RB}.riskNow(0.3, "${K}", 1)`), other = await g(`${RB}.riskNow(0.3, "pizza@midwood", 1)`);
    t.check(`👀 she cased it: ${r0.toFixed(2)} → ${r1.toFixed(2)} there, nowhere else (${other.toFixed(2)})`, r1 < r0 - 0.05 && Math.abs(other - r0) < 1e-9);
    const words = await g(`[0.1, 0.2, 0.4, 0.8].map(p => ${CF}.oddsLine(p))`);
    t.check(`🧠 how it looks, in her words: "${words.join('" · "')}"`, words.every(w => w && w.length > 8 && !/%|\d/.test(w)));
    await g(`(${RB}.record({ place: "${K}", way: "sneak", take: 10, till: true, seen: false }), true)`);
    t.check("…one look is good for one job", !(await g(`${CF}.isCased("${K}")`)));

    // ── 👗 the clothes, the town ──
    await g(`(${RB}.S.seenAt.length = 0, ${RB}.RB.force.look = "pink", ${RB}.record({ place: "${K}", way: "sneak", take: 0, till: true, seen: true }), true)`);
    const st0 = await g(`ctx.rob.status()`), a0 = await g(`${CF}.alertOf("${K}")`), v0 = await g(`${CF}.advice()`);
    await g(`(${RB}.RB.force.look = "blue", true)`);
    const st1 = await g(`ctx.rob.status()`), a1 = await g(`${CF}.alertOf("${K}")`);
    t.check(`👗 seen: a known face (rung ${st0}) — in other clothes nobody's (${st1}); the pizza man's half as alert (${a0.toFixed(2)} → ${a1.toFixed(2)})`, st0 >= 1 && st1 < st0 && Math.abs(a1 - a0 / 2) < 0.01);
    t.check(`🛋️ Velvel tells her what to do about it: "${v0}"`, /cloth|dress|outfit/i.test(v0) && await g(`${CF}.advice()`) !== v0);
    const lk = await g(`(delete ${RB}.RB.force.look, ${CF}.lookNow())`);
    await t.L(`import("./js/core/save.js").then(m => (m.shared.update(s => { s.luluHair = "#123456"; }), true))`);
    t.check("👗 her real look is what she has on (a new hair color is a new look)", !!lk && await g(`${CF}.lookNow()`) !== lk);

    // ── 👛 the same small job, over and over ──
    const pays = await g(`(${RB}.S.tired = {}, Array.from({ length: 12 }, () => ${CF}.streetPay("pocket", 100).take))`);
    t.check(`👛 wallet after wallet: ${pays.join(", ")}`, pays[0] === 100 && pays[11] < 60 && pays.every((x, i) => x > 0 && (!i || x <= pays[i - 1])));
    t.check("…and it comes back by itself", await g(`(${RB}.S.tired.pocket.at -= 86400000, ${CF}.streetPay("pocket", 100).take)`) === 100);

    // ── ⚖️ the court holds it until the verdict ──
    const TRUCK = "ARMORED CAR ROBBERY (A SACK)", book = async (hot, ch) => { await g(`(${RB}.S.hot = ${hot}, true)`); const c = await coins(); await emit("law:booked", { charges: ch, bail: 20 }); await t.frames(3); return c - await coins(); };
    const took = await book(1000, [TRUCK]);
    t.check(`⚖️ booked for the truck with 1,000 hot: the hot money's gone and the court takes ${took} — and holds it (${await g(`ctx.law.held`)})`, took > 1000 && await g(`ctx.law.held`) === took && await g(`ctx.rob.hot`) === 0);
    await emit("law:release", { how: "bail", paid: 20 });
    t.check("…out on bail: the case is open, the court still holds it", await g(`ctx.law.held`) === took);
    const again = await book(0, [TRUCK]);
    t.check(`…booked again on the same charge: nothing taken for twice (${again})`, again === 0);
    let c = await coins(); await emit("law:verdict", { verdict: "fine", fine: 0, paid: 0, charges: [TRUCK], lawyer: true }); await t.frames(2);
    t.check(`⚖️ a fine with a lawyer beside her: half of it back (+${await coins() - c})`, await coins() - c === Math.round(took / 2) && await g(`ctx.law.held`) === 0);
    const t2 = await book(0, [TRUCK]); c = await coins(); await emit("law:verdict", { verdict: "dismissed", charges: [TRUCK], lawyer: false }); await t.frames(2);
    t.check(`⚖️ case dismissed: all of it back (${t2} → +${await coins() - c})`, t2 > 0 && await coins() - c === t2);
    await book(0, [TRUCK]); c = await coins(); await emit("law:verdict", { verdict: "fine", charges: [TRUCK], lawyer: false }); await t.frames(2);
    t.check("⚖️ a fine with nobody beside her: the court keeps it", await coins() === c && await g(`ctx.law.held`) === 0);
    c = await coins(); await emit("law:verdict", { verdict: "dismissed", charges: ["SPEEDING"] }); await t.frames(2);
    t.check("🧮 …and a verdict with nothing held never pays a coin", await coins() === c);

    // ── 🏦 the bank job: the trail goes cold, the banks are hot ──
    const H = `import("./js/features/heist/job.js")`;
    const bank = await t.L(`${H}.then(m => { m.S.onFile = 2000; m.S.fileAt = Date.now(); const a = m.onFile(); m.S.fileAt = Date.now() - 14 * 86400000; const b = m.onFile(); m.S.recent = []; const h0 = m.bankHeat(); m.S.recent = [Date.now()]; const h1 = m.bankHeat(); m.S.recent = [Date.now() - 6 * 86400000]; return { a, b, h0, h1, h2: m.bankHeat() }; })`);
    t.check(`🏦 of 2,000 on file the court can trace ${bank.a} today, ${bank.b} two weeks later; the banks: calm ${bank.h0} → hot ${bank.h1.toFixed(1)} → calm again ${bank.h2}`, bank.a === 2000 && bank.b < 600 && bank.h0 === 0 && bank.h1 > 0.9 && bank.h2 === 0);
    const claw = await t.L(`${H}.then(m => { m.S.onFile = 2000; m.S.fileAt = Date.now(); return m.clawback(["BANK HEIST (WITH A BANANA)"]); })`);
    t.check(`⚖️ booked for the bank: ${claw} — half of what they can trace + the fine, with the court till the verdict`, claw === 1500 && await g(`ctx.law.held`) === 1500);
  },
};
