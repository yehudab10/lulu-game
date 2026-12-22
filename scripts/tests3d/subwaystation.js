// 🚉 THE STATION AND THE FARE (roadmap 87 step 2, ci/subway): GO IN at the street doors → the hall; TAP IN takes two coins and the second
// time the card taps by itself; up to the real platform, the real train comes in, she gets on; no coins → the gate opens and it's
// remembered; over the turnstile unseen, seen by the agent, seen by the officer (the ticket on City Hall's ledger, a sorry once, a run that
// works only with a train up there); free gates on Shabbos; and the rules: not paying never pays (3,000 rides).
const trip = require("../lib/subway.js");
module.exports = {
  name: "subwaystation", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,cars,law,cityhall,seasons,qtrain,interiors,pins,subway",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), D = `__lulu3d.ctx.subway.debug`, H = `${D}.station.HERE.rt`;
    if (!await q.midwood()) return;
    const C = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const enter = async (cop = null) => { await g(`(ctx.subway.debug.station.DBG.cop = ${JSON.stringify(cop)}, true)`); if (!await q.gap("KINGS HWY")) return false; await q.station("KINGS HWY"); await t.frames(6); const l = await q.use(); return /GO IN/.test(l) && t.until(`${H} && ${H}.ready && __lulu3d.state === "interior"`, "in the hall", 60000); };
    const out = async () => { await g(`(ctx.subway.debug.station.HERE.rt.leave(), true)`); return t.until(`__lulu3d.state === "footRun"`, "out on the street", 30000); };
    const seen = w => g(`(() => { const S = ctx.subway.debug.station, d = S.HERE.rt.data; S.DBG.blind = ${w ? "false" : "true"}; S.DBG.look = ${w === "agent"}; ${w ? `const W = d.watch.find(x => ${w === "cop" ? "x.cop" : "x === d.agent"}); W.see = 40; W.w = 3.2; if (d.agent !== W) { d.agent.see = 0; }` : ""} return true; })()`);
    const go = (fn, a) => g(`(window.__r = null, ctx.subway.debug.station.${fn}(ctx.subway.debug.station.HERE.rt, ${a}).then(v => window.__r = { v }), true)`);
    // paying
    if (!t.check("GO IN at the doors", await enter())) return;
    await t.frames(10); await go("tap", 0); await t.until(`${H}.data.in === true`, "through the turnstile", 20000);
    t.check("two coins, no more", await C() === 98, String(await C()));
    // up, the train, on
    await t.frames(4); await g(`(ctx.subway.debug.station.up(ctx.subway.debug.station.HERE.rt, 1), true)`);
    if (!await t.until(`${D}.UP.rt && ${D}.UP.rt.ready`, "up on the platform", 40000)) return t.check("platform", false, await q.err());
    await t.frames(6); t.check("the living town round the platform", await g(`!!ctx.streetView && ctx.subway.debug.UP.v.sign === "AVENUE M"`));
    await q.train("KINGS HWY", 1); await t.frames(16);
    t.check("the train stands there, its doors open", await g(`ctx.subway.debug.UP.rt.data.here === true && ctx.subway.debug.UP.rt.data.k > 0.5`));
    await g(`(ctx.subway.debug.UP.rt.hots.find(h => h.id === "on").action(), true)`);
    if (!await q.car("from the platform into the car")) return t.check("on", false, await q.err());
    const r = await q.ride(); t.check("…on that train", r && r.from === "KINGS HWY" && r.to === "AVENUE M", JSON.stringify(r));
    await q.at(0.97); if (!await q.street()) return; t.check("nothing more to pay", await C() === 98, String(await C()));
    // the card taps by itself
    if (!await enter()) return; const c0 = await C();
    await g(`(() => { const rt = ctx.subway.debug.station.HERE.rt, o = rt.lulu.obj; o.position.set(-0.6, 0, 0.7); o.rotation.y = Math.PI; ctx.cam.free.yaw = Math.PI; return true; })()`); await t.stick(0, -1); await t.frames(20); await t.stick(0, 0);
    t.check("the second time the card taps by itself", await t.until(`${H}.data.in === true`, "she walked straight through", 15000) && await C() === c0 - 2, `${c0} → ${await C()}`);
    if (!await out()) return;
    // over it, nobody looking · the agent sees · the officer sees
    if (!await enter()) return; await seen(null); const c1 = await C(); await go("evade", `"hop", 2`); await t.until(`window.__r`, "over", 20000);
    t.check("over the turnstile, unseen: in, nothing paid", await g(`ctx.subway.debug.station.HERE.rt.data.in === true`) && await C() === c1); await out();
    if (!await enter()) return; await seen("agent"); await t.frames(3); await go("evade", `"hop", 2`); await t.until(`window.__r`, "over", 20000);
    t.check("the agent saw: she shouts, and the two coins can still be paid", await g(`ctx.subway.debug.station.HERE.rt.data.shouted === true`)); await out();
    const owed = () => g(`ctx.cityhall.tax.ledger.bills.filter(b => b.subway && !b.paid).reduce((a, b) => a + b.amount, 0)`);
    if (!await enter("post")) return; await seen("cop"); const n0 = await owed(), c2 = await C(); await go("evade", `"hop", 2`);
    if (!await q.answer(/Take the ticket/)) return t.check("the officer asks", false, await g(`document.body.innerText.slice(0, 400)`));
    await q.talkOn(`__lulu3d.state === "footRun"`);
    t.check("caught: a ticket on the town's ledger, walked out", await t.until(`__lulu3d.state === "footRun"`, "back on the street", 30000) && await owed() === n0 + 45 && await C() === c2, `${await owed()} owed`);
    if (!await enter("post")) return; await seen("cop"); await go("evade", `"hop", 2`); if (!await q.answer(/sorry/i)) return; await q.talkOn(`window.__r`);
    t.check("sorry works once: two coins, and in", await t.until(`window.__r`, "warned", 20000) && await g(`ctx.subway.debug.S3.warned === true && ctx.subway.debug.station.HERE.rt.data.in === true`) && await C() === c2 - 2); await out();
    // no coins: never stranded
    await t.L(`import("./js/core/save.js").then(m => (m.wallet.spend(m.wallet.coins), true))`);
    if (!await enter()) return; await go("tap", 0); await t.until(`window.__r`, "the gate", 20000);
    t.check("no coins: the gate opens, and it's remembered", await g(`ctx.subway.debug.station.HERE.rt.data.in === true && ctx.subway.debug.S3.owes === 1`)); await out();
    // Shabbos
    await g(`(ctx.subway.debug.__d = ctx.seasons.day, ctx.seasons.day = (...a) => Object.assign({}, ctx.subway.debug.__d.apply(ctx.seasons, a), { shabbos: true }), true)`);
    if (!await enter()) return; t.check("Shabbos: the gates stand open, nobody pays, nobody watches", await g(`(() => { const d = ctx.subway.debug.station.HERE.rt.data; return d.free && d.in && !d.watch.length && d.arms.every(a => !a.col.on) && !d.gateCol.on; })()`)); await out();
    await g(`(ctx.seasons.day = ctx.subway.debug.__d, true)`);
    // the rules: a rider who always hops and never looks round, against one who pays
    const sim = await t.L(`Promise.all([import("./js/features/subway/fare.js"), import("./js/features/subway/data.js")]).then(([R, D]) => { const S = R.S, keep = JSON.stringify(S.heat); S.heat = {}; let cost = 0, caught = 0, at = Date.now(), s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const N = 3000;
      for (let i = 0; i < N; i++) { at += 864e5 / 6; const k = R.officer("sim", rnd(), rnd(), at); if (k && rnd() < 0.4) { caught++; cost += D.FARE.ticket; } R.warm("sim", 1, at); } S.heat = JSON.parse(keep); return { per: cost / N, fare: D.FARE.price, caught: caught / N }; })`);
    t.check("not paying costs more than paying in the long run, and never pays", sim.per > sim.fare * 2, JSON.stringify(sim));
    t.check("nothing threw", !(await q.err()), await q.err());
  },
};
