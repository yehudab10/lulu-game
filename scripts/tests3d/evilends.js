// 🎬 HOW IT ENDS (features/evil/engine.js › end, front.js › finale): caught · the customers carry it home · she walks away · she gives it all back. Upright.
const { base, kit } = require("../lib/evil.js");
module.exports = Object.assign(base({ viewport: { width: 390, height: 844 } }), {
  name: "evilends",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D; await K.boot(); const coins = () => g(`L3.wallet.coins`), last = () => g(`__ends[__ends.length - 1]`), noChase = () => g(`(ctx.foot.dropChase(), ctx.law.chasing, 1)`);
    // (💻 the small door to the raid on her computer: somebody listening at it)
    await t.L(`import("./js/core/ctx.js").then(m => { window.__emit = m.emit; window.__ev = []; const E = { add: o => (__ev.push(o), true), answered: by => __ev.push("answered:" + by) }; if (!m.ctx.computer) m.ctx.computer = {}; Object.defineProperty(m.ctx.computer, "evidence", { value: E, configurable: true }); return true; })`);
    // ── the customers, all together ──
    await K.open("cure", "r.till = 90; r.taken = 400; r.gross = 490; r.heat = 0"); await K.at(0.5, 5, K.front("cure"), 50); const c0 = await coins();
    await g(`(${D}.finish("cure", "mob"), 1)`); await t.until(`__lulu3d.ctx.evil.debug.front.F.march.filter(w => w.t > 1.6).length >= 3`, "a parade of shelves", 20000); await t.shot("mob");
    t.check("they carry the shop home: five people, the till with them, her pocket untouched", (await last()).how === "mob" && await coins() === c0 && !(await K.run("cure")));
    await t.frames(60); t.check("the front says who took it", await g(`${D}.S.after.cure.how === "mob" && ctx.storefronts.debug.F.claims.get(${D}.S.after.cure.front).label.includes("CUSTOMERS")`)); await t.shot("gone");
    // ── the one with the notebook ──
    const n0 = await g(`${D}.S.name`); await K.open("loans", "r.till = 120; r.taken = 1000; r.gross = 1120; r.heat = 60"); await K.at(0.5, 4.6, K.front("loans"), 50); const c1 = await coins();
    await g(`(${D}.finish("loans", "raid"), 1)`); await t.until(`__lulu3d.ctx.dialogOpen`, "she has a word", 20000); await t.frames(50); await t.shot("raid"); await K.over(`${D}.front.F.finale`);
    t.check("caught: the till gone, 300 of the 1,000 back to the customers, a warrant", (await last()).how === "raid" && await coins() === c1 - 300 && await g(`ctx.law.warrants.length > 0`), JSON.stringify([await last(), c1, await coins()]));
    t.check("…a man on the beat, and she can still run", await g(`!!ctx.foot.chasing`)); await noChase();
    t.check("her name is known now: a little everywhere, a lot for loans", await g(`${D}.S.name`) > n0 && await g(`${D}.S.kinds.loans > 1.5 && !(${D}.S.kinds.holes > 0)`));
    // ── when she isn't there ──
    await K.open("holes", "r.till = 50; r.taken = 100"); await g(`(() => { const p = ctx.foot.pos, f = ${D}.front.frontOf("holes"); p.set(f.door.x + 150, 0.05, f.door.z); return 1; })()`); const m0 = await g(`ctx.phone.inbox.msgs.length`);
    await g(`(${D}.finish("holes", "raid"), 1)`); await t.frames(10); t.check("far away, she hears it from Kalman", (await last()).how === "raid" && await g(`ctx.phone.inbox.msgs.slice(${m0}).some(m => /Fixler/.test(m.from) && /tape measure/.test(m.msg))`)); await noChase();
    // ── enough ──
    await K.open("cure", "r.till = 70; r.gross = 300; r.taken = 230"); await K.enter("cure"); const c2 = await coins(); await K.hot("evilBoss"); await K.answer(/enough/); await K.answer(/Lock the door/); await K.over(`(__interiors.room && __interiors.room.busy)`);
    t.check("she locks the door and walks: the till is hers", await coins() === c2 + 70 && (await last()).how === "closed" && await t.until(`__lulu3d.state === "footRun"`, "outside", 30000));
    t.check("…and something stays in her computer: a short note, federal for pickle juice; nothing for the ones that were caught", await g(`__ev.length === 1 && __ev[0].by === "evil" && __ev[0].fed === true && __ev[0].weight === 1 && __ev[0].what.length <= 60`), JSON.stringify(await g(`__ev`)));
    await g(`(__emit("law:verdict", { verdict: "notguilty", fine: 0, charges: ["WIRE FRAUD (900 PERCENT)"] }), 1)`); const nv = await g(`__ev.length`); await g(`(__emit("law:verdict", { verdict: "fine", fine: 200, charges: ["WIRE FRAUD (900 PERCENT)"] }), 1)`);
    t.check("a court that punished it settles that; one that didn't, doesn't", nv === 1 && await g(`__ev[1] === "answered:evil"`));
    // ── and the good way out ──
    const n1 = await g(`${D}.S.name`); await K.open("holes", "r.till = 100; r.gross = 800; r.taken = 700"); await K.enter("holes"); const c3 = await coins(); await K.hot("evilBoss"); await K.answer(/enough/); await t.frames(20); await t.shot("enough"); await K.answer(/money back/); await K.over(`(__interiors.room && __interiors.room.busy)`);
    t.check("everybody's money back: 500 out of her own pocket, and the town forgets a little", await coins() === c3 - 500 && (await last()).how === "sorry" && await g(`${D}.S.name`) < n1 && await g(`__ev.length === 2`)); await t.until(`__lulu3d.state === "footRun"`, "outside", 30000); await K.at(0, 6, K.front("holes"), 50); await t.shot("sorry");
    // ── nothing open, nothing running ──
    t.check("no scheme: no signs of hers but the old ones, no beat, no row", await g(`(() => { const n = ctx.evil.running().length; ${D}.W.t = 1e6; ${D}.S.after = {}; return n === 0; })()`)); await t.frames(60); t.check("…and the fronts are the town's again, but the clinic, which is a place for everybody (key or no key)", await g(`(() => { const F = ${D}.front; return F.F.claimed.length === 1 && F.F.claimed[0] === F.fixed("faces").id; })()`));
  },
});
