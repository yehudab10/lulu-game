// 🏙️ THE HIGH LIFE, landing 6 (features/highlife › penthouse.js + wallst/penthouse.js — ci/highlife, roadmap 77 C):
//   • the maths (no faucet): a sale through the board returns LESS than she paid, a forced sale less again; the maintenance
//     grows with every other home (real estate's rule); the board's yes falls with warrants / crooked heat / debt / asking
//     again, rises with an envelope, never 0 or 1; a long sim of buy → sell loses coins every round
//   • THE BOARD in the lobby (a person): lease → nights on THE BILLS; two weeks behind → the lease ends, Ruben says so at
//     the door; buy → the price on the spot, the co-op's maintenance; sold back at 88 %
//   • the envelope: found by the Shmooze a few played days later → a fine, BRIBING A CO-OP BOARD, out (a forced sale)
//   • a money crime on file while she lives there: the board meets about her → out
//   • the street: the residences' door on Chutzpah Tower's lot, Ruben the doorman beside it; resident → the elevator → the
//     room (Mrs. Shapiro, the house phone, the view drawn by the hour); a party night → the after-party up there
//   • loose ends: the kerb town car has colliders now; a founder (careers' top fund rank) gets a STANDING table at the
//     Grill; Lulu sits at the round table for the dinner, the cheque's leather folder in front of her
//   Pictures (3d/docs/qa/highlife-penthouse-*): the door, the room by day + at dusk (sideways + upright), the dinner seat.
module.exports = {
  name: "highlifepenthouse",
  viewport: { width: 844, height: 390 },
  query: "&enable=world,foot,town,homes,atmos,manhattan,interiors,perks,together,banter,wallst,highlife,stocks,phone,community,law,power",
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, HD = "ctx.highlife.debug", PH = "ctx.highlife.penthouse", O = "ctx.wallst.debug.out.OUT";
    const shots = async name => { await t.frames(36); await t.shot(`${name}-sideways`); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(24); await t.shot(`${name}-upright`); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(8); };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(${HD}.reset(), ${HD}.FORCE.holy = false, ${PH}.PX.force.quiet = true, true)`);

    // ── the maths ──
    const M = await g(`(() => { const R = ${HD}.R, P = ${HD}.R && ctx.highlife.debug.R; const out = {};
      out.sale = R.saleBack(900000); out.forced = R.saleBack(900000, true); out.owed = R.saleBack(900000, true, 100000);
      out.m0 = R.nightCost("buy", 0); out.m4 = R.nightCost("buy", 4); out.lease = R.nightCost("lease", 9);
      const base = { coins: 2e6, need: 9e5 };
      out.p = R.boardP(base); out.pW = R.boardP(Object.assign({ warrants: 1 }, base)); out.pH = R.boardP(Object.assign({ heat: 3 }, base)); out.pO = R.boardP(Object.assign({ owing: 5 }, base));
      out.pT = R.boardP(Object.assign({ tries: 2 }, base)); out.pG = R.boardP(Object.assign({ gift: true }, base)); out.pAll = R.boardP(Object.assign({ warrants: 9, heat: 20, owing: 1, tries: 9 }, base)); out.pBest = R.boardP(Object.assign({ gift: true }, base));
      out.why = [R.boardWhy({ coins: 1, need: 9 }), R.boardWhy(Object.assign({ warrants: 1, heat: 1 }, base)), R.boardWhy(Object.assign({ heat: 4 }, base)), R.boardWhy(base)];
      out.g0 = R.giftP(0); out.g5 = R.giftP(5);
      // the long run: buy at the price, hold a played week (maintenance), sell back — 200 rounds
      let c = 0; for (let i = 0; i < 200; i++) { c -= 900000; c -= R.nightCost("buy", i % 4) * 7; c += R.saleBack(900000); } out.sim = c;
      return out; })()`);
    t.check(`a sale back returns less than she paid (${M.sale} < 900000), a forced one less again (${M.forced}), what she owes comes off (${M.owed})`, M.sale < 900000 && M.forced < M.sale && M.owed === M.forced - 100000);
    t.check(`the maintenance grows with her other homes (${M.m0} → ${M.m4} with four); a lease is the rent (${M.lease})`, M.m4 > M.m0 && M.lease === 2000);
    t.check(`the board's yes falls with a warrant (${M.pW.toFixed(2)}), heat (${M.pH.toFixed(2)}), debt (${M.pO.toFixed(2)}), asking again (${M.pT.toFixed(2)}) from ${M.p.toFixed(2)}`, M.pW < M.p && M.pH < M.p && M.pO < M.p && M.pT < M.p);
    t.check(`…an envelope helps (${M.pG.toFixed(2)}); never 0 or 1 (worst ${M.pAll.toFixed(2)}, best ${M.pBest.toFixed(2)})`, M.pG > M.p && M.pAll > 0 && M.pBest < 1);
    t.check(`…and says why: ${M.why.join(" · ")}`, M.why[0] === "broke" && M.why[1] === "warrant" && M.why[2] === "heat" && M.why[3] === "any");
    t.check(`the envelope gets riskier with use (${M.g0.toFixed(2)} → ${M.g5.toFixed(2)})`, M.g5 > M.g0);
    t.check(`no faucet: 200 rounds of buy → a week → sell back = ${M.sim.toLocaleString()} coins`, M.sim < 0);

    // ── the board says yes: a lease on THE BILLS; two weeks behind → out ──
    await g(`(${HD}.coins(200000), ${PH}.PX.force.board = 0, true)`);
    const L1 = await g(`${PH}.apply("lease")`);
    t.check("leased: the board said yes", L1.yes && await g(`${PH}.kept() && ${PH}.state.kind === "lease"`));
    t.check(`…the application fee was taken (${await g(`${HD}.purse()`)} of 200,000 left)`, await g(`${HD}.purse() === 200000 - 750`));
    await g(`${HD}.days(2)`);
    const st1 = await g(`${HD}.bill()`);
    t.check(`the statement carries the nights (${JSON.stringify(st1.lines)})`, st1.lines.some(l => /penthouse · 2 nights \(rent\)/.test(l[0]) && l[1] === 4000));
    await g(`(${HD}.coins(0), ${HD}.days(1), ${HD}.bill(), ${HD}.bill(), true)`);
    t.check("two weeks unpaid: the lease ends, Ruben will tell her", await g(`!${PH}.kept() && ${PH}.state.gone === "dropped" && ${PH}.state.told === false`));
    await g(`(${PH}.PX.force.rows = [], ${PH}.door(() => (window.__went = true)))`);
    t.check(`…at the door, Ruben says it ("${(await g(`${PH}.PX.said`)).slice(0, 50)}…") — and once`, await g(`${PH}.state.told === true && !window.__went`));

    // ── buy: the price on the spot, the maintenance, sold back for less ──
    await g(`(${HD}.reset(), ${HD}.FORCE.holy = false, ${PH}.PX.force.quiet = true, ${PH}.PX.force.board = 0, ${HD}.coins(1000000), true)`);
    t.check("the board says no to an empty wallet (the price, said)", !(await g(`${HD}.coins(5000), ${PH}.apply("buy")`)).yes);
    await g(`${HD}.coins(1000000)`);
    const B1 = await g(`${PH}.apply("buy")`);
    t.check("bought: 900,000 + the application, paid on the spot", B1.yes && await g(`${PH}.state.kind === "buy" && ${PH}.state.paid === 900000 && ${HD}.purse() === 1000000 - 900000 - 750`));
    await g(`${HD}.days(3)`);
    const st2 = await g(`${HD}.bill()`);
    t.check(`the co-op's maintenance on the statement (${JSON.stringify(st2.lines)})`, st2.lines.some(l => /maintenance/.test(l[0]) && l[1] >= 1350));
    const sold = await g(`${PH}.letGo()`);
    t.check(`sold back through the board: "${sold.slice(0, 60)}…"`, /792,000/.test(sold) && await g(`!${PH}.kept()`));

    const streetPart = async () => {
    // ── the street: Manhattan ──
      if (!await g(`!!(ctx.manhattan && ctx.manhattan.debug && ctx.manhattan.debug.go)`)) { t.check("skipped the street: no Manhattan on this branch", true); return; }
      await g(`(${HD}.reset(), ${HD}.FORCE.holy = false, ${PH}.PX.force.quiet = true, ${PH}.PX.force.board = 0, ${PH}.PX.force.evict = 1, ${HD}.coins(300000), ${PH}.apply("lease"), true)`);
      await g(`(window.__mhIn = null, ctx.manhattan.debug.go({ x: 66, z: -100, h: Math.PI / 2 }, 0).then(r => (window.__mhIn = r)), true)`);
      if (!await t.until(`window.__mhIn === true`, "in Manhattan", 120000)) return;
      await t.frames(30);
      const D = await g(`(() => { const S = ${O}.S; if (!S) return null; const d = S.doors.find(d => d.id === "penthouse"); return d ? { x: d.x, z: d.z, fx: d.fx, fz: d.fz, man: !!d.man } : null; })()`);
      t.check("the residences' door is on Chutzpah Tower's lot, with a doorman", !!D && D.man, JSON.stringify(D));
      const K = await g(`(() => { let o = null; ${O}.S.group.traverse(x => { if (x.name === "HLKerb") o = x; }); if (!o) return null; const p = o.position; return ${O}.S.cols.filter(c => Math.hypot(c[0] - p.x, c[1] - p.z) < 6).length; })()`);
      t.check(`the kerb's town car stands solid (${K} colliders round it)`, K >= 4);
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
      t.check("Ruben stands by the door (a person, made with the street's vendors)", await t.until(`!!(__lulu3d.ctx.wallst.debug.out.OUT.doormen && __lulu3d.ctx.wallst.debug.out.OUT.doormen.length)`, "the doorman", 15000));
      await g(`(() => { const D = ${O}.S.doors.find(d => d.id === "penthouse"), x = D.x + D.fx * 2.6 + D.fz * 0.4, z = D.z + D.fz * 2.6 - D.fx * 0.4, h = Math.atan2(-D.fx, -D.fz); const p = ctx.manhattan.toWorld(x, z), F = ctx.foot.debug.F; F.pos.set(p.x, 0, p.z); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = h; F.h = h; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = h; return true; })()`);
      await t.frames(200);
      await t.shot("door-sideways");
      // she's a resident: the door → the elevator → the room
      await g(`(() => { const D = ${O}.S.doors.find(d => d.id === "penthouse"); ctx.wallst.debug.out.enterDoor(D); return true; })()`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "wallstPenthouse"`, "up in the penthouse", 60000)) return;
      t.check("Mrs. Shapiro + the house phone (highlife's room hook)", await t.until(`!!(__interiors.room.byId.hlShapiro && __interiors.room.hots.find(h => h.id === "hlHousePhone"))`, "the housekeeper", 8000));
      const tris = await g(`(() => { let n = 0; for (const b of __interiors.room.built || []) b.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !/^(hl|npc)/i.test(o.parent && o.parent.name || "")) n++; }); return n; })()`);
      t.check(`a few draws (${tris} meshes built in the room, people aside)`, tris > 0 && tris < 120);
      await g(`(() => { const r = __interiors.room; r.lulu.obj.position.set(-1.0, 0, -3.2); r.lulu.obj.rotation.y = Math.PI * 0.2; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.PI * 0.2; return true; })()`);
      await t.L(`import("./js/core/dialog.js").then(m => { for (let k = 0; k < 6 && m.isOpen(); k++) { m.dialogFastForward(); m.closeDialog(); } return true; })`);
      await shots("room-day");
      await g(`(ctx.wallst.debug.penthouse.PHF.phase = "dusk", __interiors.room.data.skyT = 9, true)`);
      await t.frames(10);
      t.check("the view follows the hour (dusk redrawn)", await g(`__interiors.room.data.phase === "dusk"`));
      await shots("room-dusk");
      await g(`(ctx.wallst.debug.penthouse.PHF.phase = null, true)`);
      // a party night: the after-party up here (party.js's guests round the room's party spot)
      await g(`(__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state !== "interior"`, "out again", 20000);
      await g(`(${HD}.S.eve = { night: ${HD}.S.played }, ${HD}.S.tab = [], true)`);
      await g(`ctx.interiors[ctx.wallst.room("penthouse")].enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
      if (await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "wallstPenthouse"`, "up again", 60000)) {
        t.check("a party night: the after-party fills the penthouse", await t.until(`!!(__interiors.room.byId.hlShades && __interiors.room.byId.hlParty0)`, "the party", 8000));
        t.check("…its bill on Zeitlin's next statement", await g(`${HD}.S.tab.some(x => /party/.test(x[0]))`));
        await g(`(() => { const r = __interiors.room; r.lulu.obj.position.set(-2.4, 0, -3.0); r.lulu.obj.rotation.y = Math.PI * 0.15; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.PI * 0.15; return true; })()`);
        await t.L(`import("./js/core/dialog.js").then(m => { for (let k = 0; k < 6 && m.isOpen(); k++) { m.dialogFastForward(); m.closeDialog(); } return true; })`);
        await t.frames(40); await t.shot("party-sideways");
        await g(`(__interiors.room.leave(), true)`);
        await t.until(`__lulu3d.state !== "interior"`, "out again", 20000);
      }
      // the dinner: Lulu in the chair, the folder on the cloth
      await g(`ctx.interiors[ctx.wallst.room("grill")].enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
      if (await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "wallstGrill"`, "in the Grill", 60000)) {
        await t.frames(20);
        await g(`(() => { const r = __interiors.room; ctx.highlife.evening.diners(r); ctx.highlife.evening.sitDown(r, true); ctx.highlife.evening.folder(r, true); return true; })()`);
        await t.frames(20);          // (measured on the same frame it caught her still standing, 0.86, or already down, 0.49: seated her hips are at 0.44–0.49 and the picture is right: on the chair, feet on the floor)
        const hy = await g(`(() => { const r = __interiors.room, H = r.lulu.bones && (r.lulu.bones.Hips || r.lulu.bones.Lap); if (!H) return null; const v = H.getWorldPosition(r.lulu.obj.position.clone()); return v.y; })()`);
      t.check(`…ON the chair, among the diners (her lift ${await g(`ctx.highlife.evening.EV.seatY`)}; hips at ${hy == null ? "?" : hy.toFixed(2)} once seated)`, hy != null && hy >= 0.4 && hy < 0.75 && await g(`!!__interiors.room.byId.hlCousin`));
      t.check("Lulu sits at the round table, the cheque's folder in front of her", await g(`!!(__interiors.room.luluPose && __interiors.room.luluPose.sit && __interiors.room.data.hlFolder && __interiors.room.data.hlFolder.visible)`));
        await t.L(`import("./js/core/dialog.js").then(m => { for (let k = 0; k < 6 && m.isOpen(); k++) { m.dialogFastForward(); m.closeDialog(); } return true; })`);
        await t.frames(160); await t.shot("dinner-sideways");
        await g(`(ctx.highlife.evening.sitDown(__interiors.room, false), true)`);
        t.check("…and stands again after", await g(`!__interiors.room.luluPose && !__interiors.room.data.hlFolder.visible`));
      }
    };
    await streetPart();
    // ── the envelope: the Shmooze finds it → a fine, a warrant, out (a forced sale) ──
    await g(`(${HD}.reset(), ${HD}.FORCE.holy = false, ${PH}.PX.force.quiet = true, ${PH}.PX.force.board = 0.8, ${PH}.PX.force.caught = true, ${HD}.coins(1100000), true)`);
    const gv = await g(`${PH}.gift()`);
    const B2 = await g(`${PH}.apply("buy")`);
    t.check(`the envelope tips the board (p ${B2.p.toFixed(2)} vs the draw 0.80)`, gv && B2.yes && B2.p > 0.8);
    await g(`${HD}.days(${3})`);
    t.check("a few played days later: the Shmooze, a fine, BRIBING A CO-OP BOARD on file, and out", await g(`!${PH}.kept() && ${PH}.state.gone === "gift" && (ctx.law.warrants || []).some(w => /CO-OP/.test(w)) && ${HD}.LOG.some(e => e.ev === "letter" && /BUILDING FUND/.test(e.msg))`));
    // ── with that money crime on file, the board reads it: no, and says why ──
    await g(`(${PH}.PX.force.board = 0.99, true)`);
    const B3 = await g(`(${HD}.coins(2000000), ${PH}.apply("buy"))`);
    t.check(`asked again with a warrant on file: no ("${B3.why}")`, !B3.yes && B3.why === "warrant");
    // ── living there with a crime on file: the board meets ──
    await g(`(${PH}.PX.force.board = 0, ${PH}.apply("lease"), ${PH}.PX.force.evict = 0, ${HD}.days(1), true)`);
    t.check("a money crime on file while she lives there: the board meets about her → out", await g(`!${PH}.kept() && ${PH}.state.gone === "board"`));

    // ── loose ends: a founder's standing table ──
    await g(`(L3.emit("careers:role", { role: "fund", rank: 5, how: "promoted" }), true)`);
    t.check("a founder (careers' top fund rank) gets a STANDING table at the Grill", await g(`!!ctx.highlife.evening.state.standing && ctx.highlife.evening.invited()`));
    await g(`(ctx.highlife.evening.st().inv.used = true, ${HD}.days(1), true)`);
    t.check("…the next played day too (no letter needed)", await g(`ctx.highlife.evening.invited()`));

  },
};
