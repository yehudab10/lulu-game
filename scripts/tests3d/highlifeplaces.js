// 🏙️ THE HIGH LIFE — "more than one penthouse" (features/highlife › residences.js + penthouse.js's engine, wallst/penthouse.js's
// one kit — ci/highlife, owner 2026-12-21: "have more penthouse options maybe in/on nearby buildings so multiple players can get one"):
//   • the table: four residences on four buildings (the one-bedroom over Nickel & Dime, the Ticker Lofts over the Exchange,
//     Chutzpah Tower · 70, the Crown on the bank tower) — a ladder of prices, each decider minding his own things
//   • no faucet, EVERY row: a sale back < what she paid, a forced one less again; 200 rounds of buy → a week → sell lose coins
//   • the morning's save (S.pent) moves into S.res.penthouse unchanged and keeps billing
//   • she may hold more than one (two statements' lines, the gentle +10 % upkeep per other home — never a cap)
//   • a LINE of apartments: her unit comes from her player id — stable, and two players' differ
//   • the street: each residence's door on its own lot with its own man; resident → the elevator → her room (one kit, its own
//     dressing, a few draws); the sofa + the piano are ✋ for anyone
//   Pictures (smoke-shots/3d-highlifeplaces-*): the three new doors, the one-bedroom + the loft by day, the Crown at dusk.
module.exports = {
  name: "highlifeplaces",
  viewport: { width: 844, height: 390 },
  query: "&enable=world,foot,town,homes,atmos,manhattan,interiors,perks,together,banter,wallst,highlife,stocks,phone,community,law,power",
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, HD = "ctx.highlife.debug", PH = "ctx.highlife.penthouse", O = "ctx.wallst.debug.out.OUT";
    const shots = async (name, upright) => { await t.frames(36); await t.shot(`${name}-sideways`); if (upright) { await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(24); await t.shot(`${name}-upright`); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(8); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(${HD}.reset(), ${HD}.FORCE.holy = false, ${PH}.PX.force.quiet = true, true)`);

    // ── the table + the maths, every row ──
    const M = await g(`(() => { const R = ${HD}.R, T = ${PH}.RES, out = { rows: [] };
      for (const id of ${PH}.ORDER) { const r = T[id]; let c = 0; for (let i = 0; i < 200; i++) { c -= r.price; c -= R.nightCost("buy", i % 4, r) * 7; c += R.saleBack(r.price, false, 0, r); }
        let l = 0; for (let i = 0; i < 200; i++) l -= R.nightCost("lease", i % 4, r) * 7;
        out.rows.push({ id, lot: r.lot, room: r.room, night: r.night, price: r.price, sale: R.saleBack(r.price, false, 0, r), forced: R.saleBack(r.price, true, 0, r), m0: R.nightCost("buy", 0, r), m3: R.nightCost("buy", 3, r), sim: c, lease: l, who: r.president, gift: r.gift.charge,
          pClean: R.boardP({ coins: r.price * 3, need: r.price }, r), pWarrant: R.boardP({ coins: r.price * 3, need: r.price, warrants: 1 }, r), pHeat: R.boardP({ coins: r.price * 3, need: r.price, heat: 3 }, r), pOwing: R.boardP({ coins: r.price * 3, need: r.price, owing: 5 }, r) }); }
      return out; })()`);
    t.check(`four residences on four lots (${M.rows.map(r => `${r.id}@${r.lot}`).join(", ")})`, M.rows.length >= 4 && new Set(M.rows.map(r => r.lot)).size === M.rows.length);
    t.check(`a ladder: lease ${M.rows.map(r => r.night).join(" < ")} a night, buy ${M.rows.map(r => r.price.toLocaleString()).join(" < ")}`, M.rows.every((r, i) => i === 0 || (r.night > M.rows[i - 1].night && r.price > M.rows[i - 1].price)));
    for (const r of M.rows) t.check(`${r.id}: a sale back ${r.sale.toLocaleString()} < ${r.price.toLocaleString()}, forced ${r.forced.toLocaleString()} less again; 200 rounds buy → week → sell = ${r.sim.toLocaleString()}; leasing only ever costs (${r.lease.toLocaleString()})`, r.sale < r.price && r.forced < r.sale && r.sim < 0 && r.lease < 0);
    for (const r of M.rows) t.check(`${r.id}: upkeep grows gently with other homes (${r.m0} → ${r.m3} with three: +${Math.round((r.m3 / r.m0 - 1) * 100)} %, no cliff)`, r.m3 > r.m0 && r.m3 <= r.m0 * 1.31);
    const by = Object.fromEntries(M.rows.map(r => [r.id, r]));
    t.check(`each decider minds his own: the super shrugs at a warrant (${by.resShaft.pWarrant.toFixed(2)} = ${by.resShaft.pClean.toFixed(2)}) but not at debt (${by.resShaft.pOwing.toFixed(2)}); the loft's landlord minds only the rent (heat ${by.resLoft.pHeat.toFixed(2)} = ${by.resLoft.pClean.toFixed(2)})`, by.resShaft.pWarrant === by.resShaft.pClean && by.resShaft.pOwing < by.resShaft.pClean && by.resLoft.pHeat === by.resLoft.pClean && by.resLoft.pOwing < by.resLoft.pClean);
    t.check(`…old money minds dirty money (the tower: warrant ${by.penthouse.pWarrant.toFixed(2)} of ${by.penthouse.pClean.toFixed(2)}); the Crown minds the papers most (heat ${by.resCrown.pHeat.toFixed(2)} < the tower's ${by.penthouse.pHeat.toFixed(2)})`, by.penthouse.pWarrant < by.penthouse.pClean - 0.3 && by.resCrown.pHeat < by.penthouse.pHeat);
    t.check(`four people decide: ${M.rows.map(r => r.who).join(" · ")}`, new Set(M.rows.map(r => r.who)).size === 4);

    // ── the morning's save: S.pent → S.res.penthouse, unchanged, still billed ──
    await g(`(() => { const S = ${HD}.S; S.res = {}; S.pent = { kind: "buy", paid: 900000, cost: 0, nights: 0, tries: 0, triesAt: 0, gift: null, gone: null, told: true, since: 0, arrears: false }; return true; })()`);
    t.check("the morning's bought penthouse migrates (S.pent → S.res.penthouse, paid 900,000, kept)", await g(`${PH}.kept("penthouse") && ${PH}.state.paid === 900000 && ${PH}.state.kind === "buy" && ${HD}.S.pent === null`));
    await g(`${HD}.days(2)`);
    const b0 = await g(`${HD}.bill()`);
    t.check(`…and keeps its maintenance on THE BILLS (${JSON.stringify(b0.lines)})`, b0.lines.some(l => /penthouse · 2 nights \(maintenance\)/.test(l[0]) && l[1] === 900));

    // ── more than one: the loft too (both on the statement, the +10 % on each) ──
    await g(`(${HD}.coins(1000000), ${PH}.PX.force.board = 0, true)`);
    const A = await g(`${PH}.apply("buy", "resLoft")`);
    t.check(`she buys the loft as well (yes; ${await g(`${HD}.purse()`)} left of 1,000,000 after 340,000 + 250)`, A.yes && await g(`${HD}.purse() === 1000000 - 340000 - 250 && ${PH}.held().length === 2`));
    await g(`${HD}.days(1)`);
    const b1 = await g(`${HD}.bill()`);
    t.check(`two homes, two lines, each a little more (${JSON.stringify(b1.lines)})`, b1.lines.some(l => /penthouse · 1 night/.test(l[0]) && l[1] === 495) && b1.lines.some(l => /loft · 1 night \(upkeep\)/.test(l[0]) && l[1] === 176));
    const zr = await g(`${PH}.zeitRows()`);
    t.check("Zeitlin's card has a button for each", (zr.match(/data-hl="pent"/g) || []).length === 2 && /data-res="resLoft"/.test(zr));
    const sold = await g(`${PH}.letGo("resLoft")`);
    t.check(`selling the loft back: less than she paid ("${sold.slice(0, 50)}…"), the penthouse stays`, /292,400/.test(sold) && await g(`!${PH}.kept("resLoft") && ${PH}.kept("penthouse")`));
    await g(`${PH}.letGo("penthouse")`);

    // ── a line of apartments: units from the player id ──
    const U = await g(`(() => { const f = ${PH}.unitOf; return { a: f("resLoft", "alice123"), a2: f("resLoft", "alice123"), b: f("resLoft", "bob456"), c: f("penthouse", "carol"), mine: ${PH}.unit("resLoft"), mine2: ${PH}.unit("resLoft") }; })()`);
    t.check(`units are stable + differ by player (${U.a} · ${U.b} · ${U.c}; mine ${U.mine})`, U.a === U.a2 && U.a !== U.b && U.mine === U.mine2 && /Loft/.test(U.a));
    t.check("…no line says \"the only one\"", await g(`!JSON.stringify(Object.values(${PH}.RES).map(r => [r.hello, r.ask, r.interview, r.yes])).match(/only one|the last one|sold out/i)`));

    // ── the super minds nothing but the rent: a warrant doesn't stop the one-bedroom; debt does ──
    await g(`(${HD}.reset(), ${HD}.FORCE.holy = false, ${PH}.PX.force.quiet = true, ${PH}.PX.force.board = 0.5, ${HD}.coins(200000), (ctx.law.addWarrant && ctx.law.addWarrant(["SECURITIES FRAUD"])), true)`);
    const W1 = await g(`${PH}.apply("lease", "resShaft")`), W2 = await g(`(${PH}.letGo("resShaft"), ${PH}.apply("lease", "penthouse"))`);
    t.check(`with SECURITIES FRAUD on file: the super says yes (p ${W1.p.toFixed(2)}), the tower's board no ("${W2.why}")`, W1.yes && !W2.yes && W2.why === "warrant");
    await g(`(${PH}.letGo("resShaft"), ctx.law.clearHeat ? ctx.law.clearHeat() : null, true)`);

    // ── the door: talks to the row's own man, offers its own name ──
    await g(`(${HD}.reset(), ${HD}.FORCE.holy = false, ${PH}.PX.force.quiet = true, ${PH}.PX.force.board = 0, ${HD}.coins(5000000), ${PH}.PX.force.rows = [0, 0], window.__went = 0, true)`);
    await g(`${PH}.door(() => (window.__went++), "resCrown")`);
    t.check(`at the Crown's door: Ms. Glanz says yes to a lease → the elevator ("${(await g(`${PH}.PX.said`)).slice(0, 40)}…")`, await g(`window.__went === 1 && ${PH}.kept("resCrown") && /Approved/.test(${PH}.PX.said)`));

    // ── the street ──
    if (!await g(`!!(ctx.manhattan && ctx.manhattan.debug && ctx.manhattan.debug.go)`)) { t.check("skipped the street: no Manhattan on this branch", true); return; }
    await g(`(${PH}.PX.force.board = 0, ${PH}.apply("lease", "resShaft"), ${PH}.apply("lease", "resLoft"), ${PH}.apply("lease", "penthouse"), ${PH}.PX.force.evict = 1, true)`);
    await g(`(window.__mhIn = null, ctx.manhattan.debug.go({ x: 66, z: -100, h: Math.PI / 2 }, 0).then(r => (window.__mhIn = r)), true)`);
    if (!await t.until(`window.__mhIn === true`, "in Manhattan", 120000)) return;
    await t.frames(30);
    const D = await g(`(() => { const S = ${O}.S; if (!S) return null; return ["penthouse", "resShaft", "resLoft", "resCrown"].map(id => { const d = S.doors.find(d => d.id === id); return d ? { id, man: d.man && d.man.name, home: !!d.home } : { id }; }); })()`);
    t.check(`a door + its own man on each lot (${(D || []).map(d => `${d.id}: ${d.man}`).join(" · ")})`, !!D && D.every(d => d.man && d.home) && new Set(D.map(d => d.man)).size === 4);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
    t.check("the four men stand by their doors", await t.until(`!!(__lulu3d.ctx.wallst.debug.out.OUT.doormen && __lulu3d.ctx.wallst.debug.out.OUT.doormen.length >= 4)`, "doormen", 30000));
    const stand = async id => { await g(`(() => { const D = ${O}.S.doors.find(d => d.id === "${id}"), x = D.x + D.fx * 5.5 + D.fz * 1.6, z = D.z + D.fz * 5.5 - D.fx * 1.6, h = Math.atan2(-D.fx, -D.fz) + 0.25; const p = ctx.manhattan.toWorld(x, z), F = ctx.foot.debug.F; F.pos.set(p.x, 0, p.z); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = h; F.h = h; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = h; return true; })()`); await t.frames(160); };
    for (const id of ["resShaft", "resLoft", "resCrown"]) { await stand(id); await t.shot(`door-${id}-sideways`); }
    t.check("the ✋ at each new door reads as its building", await g(`["resShaft", "resLoft", "resCrown"].every(id => { const D = ${O}.S.doors.find(d => d.id === id); return D && D.name && /apartments|Lofts|Crown/.test(D.name); })`));
    const room = async (key, label, phase, upright) => {
      // (the first through the street door; after a room the street isn't rebuilt yet — straight in, as highlifepenthouse does)
      await g(`(() => { const D = ${O}.S && ${O}.S.doors.find(d => d.id === "${key}"); if (D) ctx.wallst.debug.out.enterDoor(D); else ctx.interiors[ctx.wallst.room("${key}")].enter({ exit: () => L3.setState("footRun", { resume: "interior" }) }); return true; })()`);
      const id = await g(`ctx.wallst.room("${key}")`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}"`, `up in ${key}`, 60000)) return false;
      await t.until(`!!__interiors.room.hots.find(h => h.id === "hlHousePhone")`, "the house phone", 8000);
      const info = await g(`(() => { const r = __interiors.room; let n = 0; for (const b of r.built || []) b.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !/^(hl|npc)/i.test(o.parent && o.parent.name || "")) n++; }); return { n, phone: !!r.hots.find(h => h.id === "hlHousePhone"), sofa: !!r.hots.find(h => h.id === "phSofa"), piano: !!r.hots.find(h => h.id === "phPiano"), look: r.data.look, res: r.data.res, priv: !!r.def.privateHome }; })()`);
      t.check(`${key}: her room from the one kit (look ${info.look}, ${info.n} meshes), the house phone, ✋ the sofa + the piano; a private home`, info.look === key && info.res && info.phone && info.sofa && info.piano && info.priv && info.n > 0 && info.n < 140);
      if (phase) { await g(`(ctx.wallst.debug.penthouse.PHF.phase = "${phase}", __interiors.room.data.skyT = 9, true)`); await t.frames(10); }
      await g(`(() => { const r = __interiors.room, L = ctx.wallst.debug.penthouse.LOOKS["${key}"]; const P = "${key}" === "resCrown" ? { x: 0.9, z: -2.5, h: -0.85 } : { x: L.at.sofa.x + 1.6, z: -L.D / 2 + 2.2, h: Math.PI * 0.15 }; r.lulu.obj.position.set(P.x, 0, P.z); r.lulu.obj.rotation.y = P.h; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = P.h; return true; })()`);
      await t.L(`import("./js/core/dialog.js").then(m => { for (let k = 0; k < 6 && m.isOpen(); k++) { m.dialogFastForward(); m.closeDialog(); } return true; })`);
      await shots(label, upright);
      await g(`(ctx.wallst.debug.penthouse.PHF.phase = null, __interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state !== "interior"`, "out again", 20000);
      return true;
    };
    await room("resShaft", "room-shaft-day", "day", true);
    // the sofa + the piano (the touch path: the ✋ actions)
    await g(`ctx.interiors[ctx.wallst.room("resLoft")].enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "wallstResLoft"`, "up in the loft", 60000)) {
      await t.frames(10);
      await g(`(__interiors.room.hots.find(h => h.id === "phSofa").action(__interiors.room), true)`);
      t.check("✋ the sofa: she sits", await g(`!!(__interiors.room.luluPose && __interiors.room.luluPose.sit)`));
      // (the sofa pushed her off its own seat; the lens faded it from under her; the stick slid her about sitting)
      const seated = () => t.L(`import("three").then(THREE => { const r = window.__interiors.room, L = r.lulu.obj.position, h = r.lulu.obj.rotation.y, on = r.cols.filter(c => c.on && L.x > c.x0 && L.x < c.x1 && L.z > c.z0 && L.z < c.z1).length, M = [], R = new THREE.Raycaster(); for (const q of r.rayRoots()) q.traverse(m => { if (!m.isMesh || m.isSkinnedMesh || !m.geometry.attributes.position) return; for (let p = m; p; p = p.parent) if (p === r.lulu.obj || p.userData.person) return; M.push(m); });
        R.camera = r.set.camera; R.set(new THREE.Vector3(L.x - Math.sin(h) * 0.1, L.y + 0.95, L.z - Math.cos(h) * 0.1), new THREE.Vector3(0, -1, 0)); const q = R.intersectObjects(M, false)[0], f = q && r.faded && r.faded.get(q.object); return { sit: !!(r.luluPose && r.luluPose.sit), on, seat: q ? +(q.point.y - L.y).toFixed(2) : 0, ghost: f ? +f.a.toFixed(2) : 1 }; })`);
      await t.L(`import("./js/core/dialog.js").then(m => { for (let k = 0; k < 6 && m.isOpen(); k++) { m.dialogFastForward(); m.closeDialog(); } return true; })`); await t.frames(60); const s0 = await seated(); t.check("…on the sofa, not beside it, and the sofa is there to see", s0.sit && s0.seat > 0.35 && s0.seat < 0.6 && s0.ghost > 0.9 && !s0.on, JSON.stringify(s0));
      await t.stick(1, 0); await t.frames(14); await t.stick(0, 0); await t.frames(6); t.check("…the stick gets her up", !(await seated()).sit); await g(`(__interiors.room.hots.find(h => h.id === "phSofa").action(__interiors.room), true)`); await t.frames(4);
      await g(`(__interiors.room.hots.find(h => h.id === "phSofa").action(__interiors.room), __interiors.room.hots.find(h => h.id === "phPiano").action(__interiors.room), true)`);
      t.check("…stands again; ✋ the piano plays", await g(`!__interiors.room.luluPose && __interiors.room.data.played === 1`));
      await t.L(`import("./js/core/dialog.js").then(m => { for (let k = 0; k < 6 && m.isOpen(); k++) { m.dialogFastForward(); m.closeDialog(); } return true; })`);
      await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out again", 20000);
    }
    await room("resLoft", "room-loft-day", "day", false);
    await room("resCrown", "room-crown-dusk", "dusk", true);
    await room("penthouse", "room-penthouse-night", "night", false);
  },
};
