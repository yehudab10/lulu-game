// 🚔🥔🧘 THREE MORE TERRIBLE BUSINESSES, the work done in the shop (features/evil: tickets.js, stack.js, breathe.js), on a sideways phone; the fourth, the balloons, is `evilsplash`.
const { base, kit } = require("../lib/evil.js");
module.exports = Object.assign(base(), {
  name: "evilrest",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D, R = "__interiors.room"; await K.boot();
    const over = async () => { await t.until(`!__interiors.room.mode`, "over", 40000); await K.over(`${R}.busy`); await t.frames(6); };
    // ── tickets: the board, whoever stands on the line, nobody else ──
    await K.open("cells", "r.stock = 0; r.greed = 3"); await K.at(0.4, 5, K.front("cells"), 40); await t.shot("cells-front"); await K.enter("cells"); await t.frames(50); await t.shot("cells-room"); await K.hot("evilWork", true, 60);
    t.check("people walk past the window, and the board has a law", await g(`!!${R}.mode && !!${R}.data.jail && ${R}.data.jail.walkers.length > 0`));
    for (let i = 0, shot = 0; i < 700 && await g(`!!${R}.mode`); i++) { const a = await g(`(J => { const w = J.zone(); return w ? (w.id === J.law() ? 1 : 0) : -1; })(${R}.data.jail)`); if (a === 1) { if (!shot++) await t.shot("cells-tickets"); await t.tap(0); await t.frames(3); } else await t.frames(3); }
    await over(); let r = await K.run("cells"); t.check(`everybody the board meant, nobody else: a full house (${r.stock})`, r.stock === 17); await K.leave();
    // ── sacks ──
    await K.open("potatoes", "r.stock = 0; r.greed = 4"); await K.at(0.4, 5, K.front("potatoes"), 40); await t.shot("potatoes-front"); await K.enter("potatoes"); await t.frames(40); const w0 = await g(`${R}.data.wares.meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0)`); await K.hot("evilWork", true, 50); t.check("a sack on a rope", await g(`!!${R}.mode && !!${R}.data.sacks.cur`));
    for (let i = 0; i < 900 && await g(`!!${R}.mode`); i++) { if (await g(`(s => !!s.cur && Math.abs(s.cur.x - (s.up.length ? s.up[s.up.length - 1].x : ${-2.35})) < 0.12)(${R}.data.sacks)`)) { await t.tap(0); if (await g(`${R}.data.sacks && ${R}.data.sacks.up.length`) === 5) await t.shot("potatoes-stack"); } else await t.frames(1); }
    await over(); r = await K.run("potatoes"); t.check(`a tower, and something to sell again (${r.stock})`, r.stock >= 15); t.check("…and the storeroom is full at once, nothing twice", await g(`(w => w.meshes.length > 0 && w.meshes.every(m => m.parent) && w.n > ${w0} * 1.5 && ${R}.cols.filter(c => c.id === "dress").length === 1)(Object.assign({ n: ${R}.data.wares.meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0) }, ${R}.data.wares))`)); await t.frames(20); await t.shot("potatoes-room"); await K.leave();
    t.check("(a sack that comes down beside the others isn't on them)", await t.L(`import("./js/features/evil/stack.js").then(m => m.lands(0.05) === "neat" && m.lands(0.3) === "ok" && m.lands(-0.5) === "off")`));
    // ── breathing ──
    await K.open("retreat", "r.stock = 0; r.greed = 3"); await K.at(0.4, 5, K.front("retreat"), 40); await t.shot("retreat-front"); await K.enter("retreat"); await t.frames(50); await t.shot("retreat-room"); await K.hot("evilWork", true, 40);
    await t.until(`__interiors.room.data.calm && __interiors.room.data.calm.ph === "open"`, "an eye", 20000); await t.hold(0); await t.frames(3); await t.shot("retreat-eye"); await t.hold(0, 0); t.check("an eye is open and the paper moves: caught, back to the start", await g(`${R}.data.calm.caught === 1 && ${R}.data.calm.p === 0`));
    let held = false, shot = 0; for (let i = 0; i < 1500 && await g(`!!${R}.mode`); i++) { const c = await g(`(c => c && c.ph === "calm" && c.left > 0.15)(${R}.data.calm)`); if (c !== held) { held = c; await t.hold(0, held ? 1 : 0); } await t.frames(2); if (!shot && await g(`${R}.data.calm.signed >= 1 && ${R}.data.calm.p > 0.5`)) { shot = 1; await t.shot("retreat-class"); } } await t.hold(0, 0);
    await over(); r = await K.run("retreat"); t.check(`four signatures, four sets of keys (${r.stock})`, r.stock >= 15 && await g(`!${R}.people.some(p => /^breather/.test(p.id))`));
  },
});
