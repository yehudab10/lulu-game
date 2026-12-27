// 💸 THE HIGH LIFE, landing 3 — ONE EVENING (features/highlife › evening.js · table.js · party.js · apron.js · street.js, and
// ci/wallst's two new rooms in features/wallst/grill.js — ci/highlife, roadmap 77 B + C). Played, end to end:
//   • a bonus week (finance:bonus) → the Grill's invitation letter; 📞 Zeitlin's 🚗 town car drops her at the Gevaldik
//     Grill (Manhattan on or off); Mr. Faivel seats her; three people pitch; THE CHEQUE; the deals settle as letters
//   • the cheque's other roads: Zeitlin's account (debt), expensing it (no firm → no; a firm → the auditor later)
//   • a fine bigger than her wallet goes onto Zeitlin's statement as DEBT (no silent cap)
//   • THE STUBBORN GOAT: the bar, the back room, the man on the bench — pictures 844×390 + 390×844 of both rooms
//   • THE PRIVATE TABLE at Resorts Whirled: Lenny's price at the rope; hands through the CASINO's purse + ledger; the quiet
//     word between hands
//   • THE AFTER-PARTY + THE MORNING AFTER: the bill on the statement, the napkin deal as a letter, the Shmooze, a hangover
//   • THE LEASING COMPANY'S MAN: three statements behind → he's sent; at the gate he says it and N-LULU goes
//   • Shabbos: no invitation, no table
const W = require("../lib/qawatch.js");
module.exports = {
  name: "highlifeevening",
  viewport: { width: 844, height: 390 },
  query: "&enable=foot,atmos,interiors,phone,community,power,highlife,wallst,stocks,corporate,buzz,perks,law,casino",
  save2d: { totalCoins: 100000, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, H = `ctx.highlife`, HD = `ctx.highlife.debug`, EV = `ctx.highlife.evening`;
    const letters = re => g(`${HD}.LOG.filter(e => e.ev === "letter" && ${re}.test(e.msg)).length`);
    const inRoom = id => t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}"`, `in ${id}`, 60000);
    const out = async () => { await g(`(__interiors.room && __interiors.room.leave(), true)`); return t.until(`__lulu3d.state !== "interior"`, "out again", 20000); };
    const hot = (id, run = true) => g(`(() => { const r = __interiors.room, h = r && r.hots.find(h => h.id === "${id}"); if (!h) return "no ${id}"; const l = typeof h.label === "function" ? h.label() : h.label; if (${run}) h.action(r, h); return l; })()`);
    const shots = async name => { await t.frames(30); await t.shot(`${name}-sideways`); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(24); await t.shot(`${name}-upright`); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(8); };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await W.install(t);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(${HD}.reset(), ${HD}.FORCE.holy = false, ${HD}.coins(60000), true)`);
    t.check("the two new rooms are Gelt Street's (ctx.wallst.room: grill · goat)", await g(`!!(ctx.wallst.room("grill") && ctx.wallst.room("goat") && ctx.interiors[ctx.wallst.room("grill")] && ctx.interiors[ctx.wallst.room("goat")])`));

    // ── Shabbos: nobody invites, the car doesn't come ──
    await g(`(${HD}.FORCE.holy = true, true)`);
    t.check("Shabbos: no invitation (finance:bonus or not)", await g(`(L3.emit("finance:bonus", { n: 1, from: "fund" }), ${EV}.invite("bonus") === false && !${EV}.invited())`));
    await g(`(${HD}.FORCE.holy = false, true)`);

    // ── 🎉 a bonus week → the invitation; the town car ──
    await g(`(${HD}.S.eve = {}, true)`);
    await g(`(L3.emit("finance:bonus", { n: 4000, from: "fund" }), true)`);
    t.check("a bonus week: the Grill's invitation letter", await g(`${EV}.invited()`) && (await letters(`/Gevaldik Grill/`)) >= 1);
    t.check(`Zeitlin's card offers the town car ("${await g(`${EV}.carLabel()`)}")`, /town car/.test(await g(`${EV}.carLabel()`)));
    const said = await g(`${EV}.car()`);
    t.check(`🚗 the car comes ("${said.slice(0, 40)}…")`, /black car/.test(said));
    if (!await inRoom("wallstGrill")) return;
    t.check("…at the Gevaldik Grill (Manhattan on or off)", await g(`__interiors.room.def.id === "wallstGrill"`));
    const faivel = await hot("maitreTalk");
    t.check(`🤵 Mr. Faivel knows she's expected ("${faivel}") and seats her`, /waiting/.test(faivel));
    await t.until(`!!__interiors.room.byId.hlCousin`, "the investors at the round table", 8000);
    const hush = () => t.L(`import("./js/core/dialog.js").then(m => { for (let k = 0; k < 6 && m.isOpen() && !m.isChoiceOpen(); k++) { m.dialogFastForward(); m.closeDialog(); } return true; })`);
    await hush(); await t.frames(12);
    t.check("three people at the round table", await g(`!!(__interiors.room.byId.hlCousin && __interiors.room.byId.hlCeo && __interiors.room.byId.hlBupkis)`));
    await g(`(() => { const r = __interiors.room, s = ctx.wallst.spots("grill").her; r.lulu.obj.position.set(s.x - 1.2, 0, s.z - 1.2); r.lulu.obj.rotation.y = 0.35; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = 0.35; r.updateCamera && r.updateCamera(0, true); return true; })()`);
    await shots("grill");
    // she gets up in the middle (out of the door before the cheque), comes back to the same table: what she has answered isn't asked again
    await g(`(${EV}.EV.force = { pitch: [0], quiet: true }, ${HD}.coins(60000), true)`);
    await hot("hlTable"); await t.until(`__lulu3d.ctx.dialogOpen && ${EV.replace(/^ctx/, "__lulu3d.ctx")}.state.heard === 1`, "the cousin has his money, the CEO is asking", 15000);
    await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out before the cheque", 30000); await t.frames(20);
    const mid = await g(`${HD}.S.eve.deals.length`);
    await g(`(ctx.interiors.wallstGrill.enter({ exit: () => L3.setState("footRun", { resume: "interior" }), from: "foot", door: "wallstGrill" }), true)`); if (!await inRoom("wallstGrill")) return;
    await t.until(`!!__interiors.room.byId.hlCousin`, "they are still sitting there", 8000); await hush();
    // the dinner: cousin 2,000 · the CEO 5,000 · the merger WITH the envelope · pick up the cheque
    await g(`(${EV}.EV.force = { pitch: [0, 0, 1], cheque: 0, quiet: true }, ${HD}.coins(60000), true)`);
    await hot("hlTable");
    await t.until(`__lulu3d.ctx.highlife.evening.state.done === true`, "the dinner's done", 15000);
    const st = await g(`${EV}.state`);
    t.check(`out before the cheque and back in: Shloimy doesn't ask again (${mid} deal, then the other two)`, mid === 1 && await g(`${HD}.S.eve.deals.filter(d => d.kind === "cousin").length`) === 1);
    const after = await g(`(() => { const S = ${HD}.S; return { deals: S.eve.deals.length, env: S.eve.deals.some(d => d.kind === "merger" && d.env), rep: S.eve.rep }; })()`);
    t.check(`the dinner: three pitches taken (${after.deals}), the merger with an envelope, the cheque picked up (rep ${after.rep})`, after.deals === 3 && after.env && after.rep === 1 && st.done);
    t.check("the evening goes on tonight (Lenny's table, the suite's party)", await g(`${HD}.S.eve.night === ${HD}.S.played`));
    await out();
    // the deals settle as letters a few played days on
    await g(`(${HD}.coins(0), ${HD}.days(7), true)`);
    t.check("a played week later: every deal settled, each a letter", await g(`${HD}.S.eve.deals.every(d => d.done)`) && (await letters(`/Shloimy|placement|Bupkis|PICKLE/`)) >= 3);

    // ── 🧾 the cheque's other roads + a fine bigger than her wallet ──
    await g(`(${HD}.S.owing = 0, ${HD}.coins(0), true)`);
    t.check("Zeitlin's account: 3,780 owed (more than paying)", /Zeitlin/.test(await g(`${EV}.cheque(2)`)) && await g(`${H}.owing === 3780`));
    t.check("expense it with no firm: \"Which firm?\"", /Which firm/.test(await g(`${EV}.cheque(3)`)));
    await g(`(${EV}.EV.force.firm = true, true)`);
    t.check("…with a firm: expensed, the auditor's turn comes later", /Client dinner/.test(await g(`${EV}.cheque(3)`)) && await g(`${HD}.S.eve.later.some(l => !l.done)`));
    await g(`(${HD}.S.owing = 0, ${HD}.coins(1000), true)`);
    const took = await g(`${HD}.fine(5000)`);
    t.check(`a 5,000 fine with 1,000 in her pocket: 1,000 taken, 4,000 onto Zeitlin's statement as DEBT (owing ${await g(`${H}.owing`)})`, took === 1000 && await g(`${H}.owing === 4000`));
    await g(`(${HD}.S.owing = 0, true)`);

    // ── 🐐 the Stubborn Goat ──
    await g(`ctx.interiors[ctx.wallst.room("goat")].enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await inRoom("wallstGoat")) return;
    t.check("the Goat: the bar, the back room's table, the man on the bench", await g(`!!(__interiors.room.byId.barkeep && __interiors.room.byId.bench && __interiors.room.hots.some(h => h.id === "goatBar") && __interiors.room.hots.some(h => h.id === "benchMan"))`));
    await hush(); await t.frames(8);
    await g(`(() => { const r = __interiors.room; r.lulu.obj.position.set(0.6, 0, -1.6); r.lulu.obj.rotation.y = -0.5; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = -0.5; r.updateCamera && r.updateCamera(0, true); return true; })()`);
    await shots("goat");
    await out();

    // ── 🎩 the private table (the casino's purse + ledger) + the quiet word ──
    await g(`(${HD}.coins(5000), true)`);
    await g(`ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await inRoom("casino")) return;
    t.check("🎩 the private table's ✋ by the host, Mr. Gelbfish beside it", await g(`__interiors.room.hots.some(h => h.id === "hlPrivate") && !!__interiors.room.byId.hlGelbfish`));
    await g(`(${H}.table.TB.force = { quiet: true }, true)`);
    await g(`${H}.table.sit(__interiors.room)`);
    t.check("5,000 in her pocket: Lenny names his price (10,000 at the cage) — no hands", await g(`${H}.table.TB.hands === 0`));
    const led0 = await g(`({ seq: ctx.casino.debug.S.seq, bet: ctx.casino.debug.S.bet })`);
    await g(`(${HD}.coins(40000), ${H}.table.TB.force = { quiet: true, rows: [0, 0, 0, 3], cards: [0.99, 0.0, 0.0, 0.99] }, true)`);
    await g(`${H}.table.sit(__interiors.room)`);
    const led1 = await g(`({ seq: ctx.casino.debug.S.seq, bet: ctx.casino.debug.S.bet })`);
    t.check(`two hands through the CASINO's purse (ledger seq ${led0.seq} → ${led1.seq}, bets +${led1.bet - led0.bet})`, led1.bet - led0.bet === 2000 && led1.seq - led0.seq === 3 && await g(`${H}.table.TB.hands === 2`));
    t.check("…the quiet word between hands: 5,000 on Gelbfish's word, stored", await g(`${H}.table.tips.some(x => x.n === 5000 && !x.done)`));
    await out();
    await g(`${HD}.days(1)`);
    t.check("…it settles the next played day (a letter: Gelbfish or the Commission)", await g(`${H}.table.tips.every(x => x.done)`) && (await letters(`/Gelbfish|Fairness Commission read the tape/`)) >= 1);

    // ── 🥂 the after-party + the morning after ──
    await g(`(${HD}.S.eve.night = ${HD}.S.played, ${HD}.S.tab = [], true)`);
    t.check("a dinner tonight → tonight's a party night", await g(`${H}.party.due()`));
    const pf = await g(`${H}.party.start(null)`);
    t.check(`the party's bill (${pf.bill}) is on the next statement`, await g(`${HD}.S.tab.some(x => /party/.test(x[0]) && x[1] === ${pf.bill})`));
    t.check("…not twice in one night", await g(`!${H}.party.due()`));
    t.check("signing the napkin", /sign/.test(await g(`${H}.party.sign()`)) && await g(`!!${H}.party.state.napkin`));
    await g(`${HD}.days(1)`);
    t.check("the morning after: Zeitlin's line, the napkin deal as a letter, the Shmooze", (await letters(`/morning after/`)) >= 1 && (await letters(`/About last night/`)) >= 1 && (await letters(`/SHMOOZE/`)) >= 1);
    t.check("…a hangover (buzz's own boost)", await g(`!!(ctx.perks && ctx.perks.list && ctx.perks.list().some(b => b.id === "hangover"))`));
    const bill = await g(`${HD}.bill()`);
    t.check(`…and Zeitlin's statement carries it (${JSON.stringify(bill.lines)})`, bill.lines.some(l => /party/.test(l[0])) && bill.lines.some(l => /napkin/.test(l[0])));

    // ── 📋 the leasing company's man ──
    await g(`(ctx.power.debug.FORCE.holy = false, ctx.power.debug.facts({ net: 60000, spent: 60000, homes: 3, cars: 3, days: 20, shops: 1 }), ${HD}.coins(500000), ctx.power.jet.buyJet(), ${HD}.S.owing = 0, ${HD}.S.behind = 0, ${HD}.coins(0), ${HD}.bill(), ${HD}.bill(), ${HD}.bill(), true)`);
    const dbg = JSON.stringify(await g(`({ own: ctx.power.jet.jet.owned, due: ${HD}.S.repoDue, behind: ${HD}.S.behind, owing: ${HD}.S.owing, L: ${HD}.LOG.slice(-6).map(e => e.ev + ":" + String(e.msg || e.behind || "").slice(0, 30)) })`));
    t.check("three statements behind: Shlep Leasing's man is sent (a letter), N-LULU still hers", await g(`${H}.lease.pending() && ctx.power.jet.jet.owned`) && (await letters(`/Shlep Leasing/`)) >= 1, dbg);
    await g(`(${H}.apron(), true)`);
    for (let k = 0; k < 6; k++) { await hush(); await t.frames(10); }
    await t.until(`!__lulu3d.ctx.power.jet.jet.owned`, "the lease ends", 15000);
    t.check("at the gate he says it to her face and N-LULU goes", await g(`!ctx.power.jet.jet.owned && !${H}.lease.pending()`));
  },
};
