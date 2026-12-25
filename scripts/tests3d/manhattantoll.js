// 🌆 MANHATTAN — THE TOLL'S CROOKED ROADS + NOT A SHORTCUT (features/manhattan, ci/tunnel; golden rules 5 + 14).
//   • on the Map (both mouths) + the highway's boards; the coach driver's line
//   • NOT A SHORTCUT: the legal way through Manhattan (approach, toll stop, tubes at 40, the town at 25) takes at least as
//     long as the highway between the mouths at 70 — from the real geometry
//   • tailgating behind the plaza car: the camera reads her plate → a notice by mail (City Hall's ledger) + a mark
//   • broke: "No money, no Manhattan" — a honk talks: yes (the arm lifts) / no (a mark); two marks and nobody listens
//   • running the arm: it snaps up, the notice, the call-in
//   • a borrowed Easy-Peasy pass that's been reported: the lane flashes, the pass is gone, a mark + a call-in
//   • Shabbos: dark booths, arms up, nobody takes a coin
module.exports = {
  name: "manhattantoll",
  fast: true,
  viewport: { width: 844, height: 390 },
  query: "&enable=world,foot,town,atmos,manhattan,banter,cityhall,law,pins,coach",
  save2d: { totalCoins: 300, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, true)`);
    const M = `ctx.manhattan.debug`;
    const place = (id, u, lane, v = 0) => g(`(() => { const c = ${M}.copyNear("${id}", ctx.manhattan.mouths.${id}.lap), m = c.m, P = ctx.manhattan.debug.MOUTH_STATE && null;
      const d = 50 + m.dir * [1.75, 5.25, 8.75][${lane}], p = c.F.pt(${u}, d, {}), h = p.h + (m.dir > 0 ? 0 : Math.PI), car = ctx.car;
      car.place(p.x, p.z, h); car.vx = Math.sin(h) * ${v}; car.vz = Math.cos(h) * ${v}; car.vF = ${v}; const n = ctx.world.road.nearest(p.x, p.z, c.S + ${u} * m.dir, {}); car.s = n.s; car.d = n.d; ctx.cam.snap(); return true; })()`);
    const resetArms = () => g(`(() => { for (const c of ${M}.MOUTH_STATE.copies.values()) for (const a of c.arms) { a.want = 0; a.open = 0; a.closeAt = 0; a.by = null; a.broken = false; a.asked = false; a.read = false; a.tailed = false; a.talkT = 0; } return true; })()`);
    const bills = () => g(`(ctx.cityhall && ctx.cityhall.tax && ctx.cityhall.tax.ledger ? ctx.cityhall.tax.ledger.bills.filter(b => /Toll evasion/.test(b.what)).length : -1)`);

    await step("map + boards", async () => {
      const R = await g(`(() => { const pins = (ctx.pins && ctx.pins.list ? ctx.pins.list() : []).filter(p => /^hw:manhattan/.test(p.id)).map(p => [p.id, p.lap]);
        for (const s of [4300, 5200, 11300]) ctx.world.prebuild(s); const signs = [...ctx.manhattan.debug.BOARDS].map(Math.round).sort((a, b) => a - b);
        const dina = (ctx.G.mode = "dina", ctx.manhattan.on); ctx.G.mode = "cruise"; return { pins, signs, dina, on: ctx.manhattan.on }; })()`);
      t.check("on the 📱 Map: the Dead Battery (4,850) + the Hollandaise (11,100)", JSON.stringify(R.pins) === JSON.stringify([["hw:manhattan", 4850], ["hw:manhattan:b", 11100]]), JSON.stringify(R.pins));
      t.check("the highway's boards (put up with their chunks): ½ MI + NEXT RIGHT before the Dead Battery, one each for the other way", [4200, 4560, 5240, 11400].every(s => R.signs.includes(s)), JSON.stringify(R.signs));
      t.check("Dina's mode gets nothing (no mouths, no boards, no toll)", R.on === true && R.dina === false, JSON.stringify([R.on, R.dina]));
    });

    await step("not a shortcut", async () => {
      const T = await g(`(() => { const D = ctx.manhattan.grid, Lg = D.legal, mph = x => x * 0.44704, MO = ctx.manhattan.mouths, hw = ctx.world.highway;
        const highway = Math.abs(MO.b.lap - MO.a.lap) / mph(Lg.highway);
        // a mouth's lap side, from where she leaves the right lane to the swap: the slip + the approach + the stub
        const lapSide = id => { const c = ${M}.copyNear(id, MO[id].lap); let L = 0, p0 = c.F.pt(-100, 9, {}); for (let u = -98; u <= 180; u += 2) { const d = u < 20 ? 9 + 41 * (x => x * x * (3 - 2 * x))(Math.max(0, Math.min(1, (u + 100) / 120))) : 50, p = c.F.pt(u, d, {}); L += Math.hypot(p.x - p0.x, p.z - p0.z); p0 = p; } return L; };
        const depth = D.tunnels.a.portal - D.tunnels.a.swap, depthB = D.tunnels.b.portal - D.tunnels.b.swap;
        // the town: out of the Dead Battery's portal to Dead Battery Pl, along it to West St, up West St to the Hollandaise
        const town = (D.ew["Dead Battery Pl"] - D.tunnels.a.portal) + Math.abs(D.tunnels.a.c - D.ns["West St"]) + (D.tunnels.b.c - D.ew["Dead Battery Pl"]) + Math.abs(D.tunnels.b.portal - D.ns["West St"]);
        const legal = lapSide("a") / mph(Lg.approach) + Lg.tollStop + depth / mph(Lg.tube) + town / mph(Lg.town) + depthB / mph(Lg.tube) + lapSide("b") / mph(Lg.approach);
        return { highway: +highway.toFixed(1), legal: +legal.toFixed(1), lapA: Math.round(lapSide("a")), town: Math.round(town), depth }; })()`);
      t.check("not a shortcut: the legal way through Manhattan takes at least as long as the highway between the mouths", T.legal >= T.highway, JSON.stringify(T));
    });

    await step("paid, then a phone call", async () => {
      await resetArms(); await place("a", 55, 0, 0); await t.frames(20);
      const p1 = await g(`${M}.TOLLS.paid`); await t.frames(33 * 30);
      const A = await g(`(() => { const c = [...${M}.MOUTH_STATE.copies.values()].find(c => c.m.id === "a"); return { arm: c.arms[0].want, paid: ${M}.TOLLS.paid }; })()`);
      t.check("she paid and stays standing there half a minute: the arm waits for her, one toll", p1 >= 1 && A.arm === 1 && A.paid === p1, JSON.stringify([p1, A]));
      await place("a", -40, 0, 0); await t.frames(20); await place("a", 55, 0, 0); await t.frames(20);
      await place("a", 25, 1, 0); await g(`(${M}.CROOK.nextNpc = 0, ${M}.CROOK.npc && (${M}.CROOK.npc.g.removeFromParent(), ${M}.CROOK.npc = null), true)`); await t.frames(4);
      const gap = await g(`${M}.CROOK.npc ? ${M}.CROOK.npc.u - ${M}.mouthAt(ctx.car.s).u : 99`);
      await place("a", 55, 1, 0); await t.frames(300);
      const N = await g(`(() => { const c = [...${M}.MOUTH_STATE.copies.values()].find(c => c.m.id === "a"), n = ${M}.CROOK.npc; return { by: c.arms[1].by, d: n ? ${M}.mouthAt(ctx.car.s).u - n.u : null }; })()`);
      t.check("the plaza car comes up ahead of her, not inside her, and waits behind her when she's in front: her arm stays hers", gap > 8 && N.by === "her" && N.d > 5, JSON.stringify([gap, N]));
      await g(`(${M}.CROOK.npc && (${M}.CROOK.npc.g.removeFromParent(), ${M}.CROOK.npc = null), true)`);
    });

    await step("tailgate", async () => {
      await resetArms();
      await g(`(${M}.CROOK.force.caught = true, ${M}.CROOK.nextNpc = 0, true)`);
      await place("a", 18, 1, 0);
      const npcPaid = await t.until(`(() => { const C = __lulu3d.ctx.manhattan.debug; const c = [...C.MOUTH_STATE.copies.values()].find(c => c.m.id === "a"); return !!c && c.arms[1].by === "npc" && c.arms[1].open > 0.9; })()`, "the plaza car pays in the middle lane, its arm lifts", 20000);
      const b0 = await bills(), m0 = await g(`${M}.CR.marks`);
      await place("a", 59.5, 1, 7);
      await t.frames(30);
      const b1 = await bills(), m1 = await g(`${M}.CR.marks`);
      t.check("tailgating through: the camera reads her plate — a notice by mail + the booth remembers the car", npcPaid && b1 === b0 + 1 && m1 === m0 + 1, JSON.stringify({ b0, b1, m0, m1 }));
    });

    await step("broke + talk", async () => {
      await resetArms();
      await g(`(${M}.CR.marks = 0, ${M}.CROOK.npc && ${M}.CROOK.npc.g.parent && ${M}.CROOK.npc.g.parent.remove(${M}.CROOK.npc.g), ${M}.CROOK.npc = null, ${M}.CROOK.nextNpc = performance.now() + 9e6, true)`);
      const w0 = await t.L(`import("./js/core/save.js").then(m => { const n = m.wallet.coins; m.wallet.spend(n); return n; })`);
      const paid0 = await g(`${M}.TOLLS.paid`);
      await place("a", 57, 0, 0);
      await t.frames(20);
      const T = await g(`({ paid: ${M}.TOLLS.paid, broke: ${M}.TOLLS.broke, arm: [...${M}.MOUTH_STATE.copies.values()].find(c => c.m.id === "a").arms[0].want })`);
      t.check("broke: no money, no Manhattan — the arm stays down", T.paid === paid0 && T.broke >= 1 && T.arm === 0, JSON.stringify(T));
      await g(`(${M}.CROOK.force.talk = false, ${M}.CROOK.force.known = false, true)`);
      await t.L(`import("./js/core/ctx.js").then(m => (m.emit("honk", {}), true))`);
      await t.until(`__lulu3d.ctx.manhattan.debug.CR.marks >= 1`, "a talk that doesn't work: a mark", 8000);
      await resetArms();
      await g(`(${M}.CROOK.force.talk = true, true)`);
      await t.L(`import("./js/core/ctx.js").then(m => (m.emit("honk", {}), true))`);
      await t.until(`(() => { const c = [...__lulu3d.ctx.manhattan.debug.MOUTH_STATE.copies.values()].find(c => c.m.id === "a"); return c.arms[0].by === "talk"; })()`, "a talk that works: the arm lifts", 8000);
      await resetArms();
      await g(`(${M}.CR.marks = 2, ${M}.CROOK.force.known = true, true)`);
      await t.L(`import("./js/core/ctx.js").then(m => (m.emit("honk", {}), true))`);
      await t.frames(90);
      const K = await g(`[...${M}.MOUTH_STATE.copies.values()].find(c => c.m.id === "a").arms[0].want`);
      t.check("a car the booth knows: the story doesn't work (the more marks, the likelier — no hard cap)", K === 0, String(K));
      await t.L(`import("./js/core/save.js").then(m => (m.wallet.add(${w0}), true))`);
      await g(`(${M}.CROOK.force.talk = null, ${M}.CROOK.force.known = null, ${M}.CR.marks = 0, true)`);
    });

    await step("run the arm", async () => {
      await resetArms();
      const b0 = await bills(), r0 = await g(`${M}.TOLLS.ran`);
      await place("a", 57.5, 2, 9);
      await t.frames(30);
      const R = await g(`({ ran: ${M}.TOLLS.ran, marks: ${M}.CR.marks, broken: [...${M}.MOUTH_STATE.copies.values()].find(c => c.m.id === "a").arms[2].broken, law: ctx.law && ctx.law.debug && ctx.law.debug.L ? !!ctx.law.debug.L.call : null })`);
      const b1 = await bills();
      t.check("running the arm: it snaps up and stays up, a notice by mail, a mark", R.ran === r0 + 1 && R.broken && b1 === b0 + 1 && R.marks >= 1, JSON.stringify(Object.assign(R, { b0, b1 })));
    });

    await step("borrowed pass", async () => {
      await resetArms();
      await g(`(${M}.CR.marks = 0, ctx.manhattan.pass.give("borrowed"), ${M}.CROOK.force.report = true, true)`);
      await place("a", 52, 2, 5);
      await t.frames(30);
      const P = await g(`({ pass: ctx.manhattan.pass.has, marks: ${M}.CR.marks, arm: [...${M}.MOUTH_STATE.copies.values()].find(c => c.m.id === "a").arms[2].want })`);
      t.check("a reported pass: the lane flashes, the pass is gone, a mark (+ the call-in)", P.pass === null && P.marks === 1 && P.arm === 0, JSON.stringify(P));
      await g(`(${M}.CROOK.force.report = null, true)`);
    });

    await step("shabbos", async () => {
      await resetArms();
      await g(`(${M}.TOLLS.force.shut = true, true)`);
      const p0 = await g(`${M}.TOLLS.paid`);
      await place("a", 57, 0, 0);
      await t.frames(30);
      const S = await g(`({ paid: ${M}.TOLLS.paid, arm: [...${M}.MOUTH_STATE.copies.values()].find(c => c.m.id === "a").arms[0].want })`);
      t.check("Shabbos / Yom Tov: dark booths, the arms up, nobody takes a coin", S.paid === p0 && S.arm === 1, JSON.stringify(S));
      await g(`(${M}.TOLLS.force.shut = null, true)`);
    });
  },
};
