// 🎓 WHAT SHE KEEPS from the Kollege (roadmap 69): the diploma on the wall of a home of her own (decor's EARNED wall
// art — ctx.decor.grant; it goes up with the rest of her things in her first own house) and her classes in 📱 › 💼 Jobs.
// Mostly pictures (--shots): smoke-shots/3d-careersdiploma-{wall,jobs}-*.png, upright and sideways.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersdiploma",
  fast: !SHOTS,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,decor,realestate,moveout,phone,clothes,careers,storefronts,shops,atmos",
  save2d: { totalCoins: 60000, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const shots = async (name, settle = 20) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    }
    if (await g(`ctx.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000); }
    // she finished the technician certificate and walked at her graduation (careerskollege plays all of that)
    const KD = `ctx.careers.kollege.debug`;
    await g(`(() => { const sc = ${KD}.school(), t0 = Date.now() - 86400000; sc.enrolled.abaCert = t0; for (const c of ["acro", "graph", "reinf", "ethics"]) sc.done[c] = { at: t0, grade: c === "graph" ? "B" : "A" }; sc.certs.abaCert = t0; sc.walk = ""; return ctx.decor.grant("art", "diploma"); })()`);
    t.check("the diploma is hers (earned, never bought) and it's what she'd hang", await g(`ctx.decor.owns("art", "diploma") && ctx.decor.placed("art") === "diploma"`));
    t.check("…the shop never sells it: buying is refused, and a second grant is a no-op", await g(`(() => { const S0 = ctx.decor.spent; return ctx.decor.grant("art", "diploma") === false && ctx.decor.spent === S0; })()`));

    // 📱 › 💼 Jobs: her classes
    await g(`(ctx.phone.openPhone("jobs"), true)`);
    await t.frames(SHOTS ? 40 : 8);
    const txt = await t.L(`document.body.textContent`);
    t.check("📱 › 💼 Jobs shows Brooklyn Kollege: the certificate, finished, her average", /Brooklyn Kollege/.test(txt) && /Behavior Technician Certificate/.test(txt) && /finished/.test(txt), txt.slice(0, 200));
    await shots("jobs", 25);
    await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`);
    await t.frames(10);

    // a home of her own: buy the first listed house, walk in
    if (!await t.until(`__lulu3d.ctx.realestate && __lulu3d.ctx.realestate.listings().length > 0`, "Midwood's listings", 30000)) return;
    const rec = await g(`(() => { for (const r of ctx.realestate.listings()) if (ctx.realestate.debug.buyNow(r.id)) { const h = ctx.realestate.home(r.id); return { id: r.id, x: h.ap.x, z: h.ap.z, nx: h.nx, nz: h.nz, dx: h.door.x, dz: h.door.z }; } return null; })()`);
    t.check("she buys a house in Midwood", !!rec, JSON.stringify(rec));
    if (!rec) return;
    await t.frames(30);
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${rec.x + rec.nx * 0.4}, 0.05, ${rec.z + rec.nz * 0.4}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = Math.atan2(${rec.dx} - F.pos.x, ${rec.dz} - F.pos.z); return true; })()`);
    await t.frames(10);
    const DEC = `ctx.realestate.debug.S.decor[${JSON.stringify(rec.id)}]`;
    const goIn = async () => {
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${rec.x + rec.nx * 0.4}, 0.05, ${rec.z + rec.nz * 0.4}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = Math.atan2(${rec.dx} - F.pos.x, ${rec.dz} - F.pos.z); return true; })()`);
      await t.frames(10);
      await t.until(`__lulu3d.ctx.interiors.realestateHouse.ready()`, "her house warms", 90000);
      await t.tap(0);
      return t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "inside her own house", 30000);
    };
    if (!await goIn()) return;
    await t.frames(30);
    const seeded = await g(`(${DEC} || {}).art || null`);
    t.check(`her first own house: her things go up by themselves — the diploma is on the wall (${seeded})`, seeded === "diploma");
    if (seeded !== "diploma") {
      await g(`((ctx.realestate.debug.S.decor[${JSON.stringify(rec.id)}] = ctx.realestate.debug.S.decor[${JSON.stringify(rec.id)}] || {}).art = "diploma", window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun" && !window.__interiors.room`, "back out", 20000);
      if (!await goIn()) return;
      await t.frames(30);
    }
    const hot = await g(`(() => { const h = window.__interiors.room.hots.find(x => x.id === "slot:art"); return h ? [h.x, h.z] : null; })()`);
    t.check("the wall-art spot is in the room she's standing in", !!hot);
    if (hot) await g(`(() => { const rt = window.__interiors.room; rt.lulu.obj.position.set(${hot ? hot[0] - 0.75 : 0}, 0, ${hot ? hot[1] - 0.35 : 0}); rt.lulu.obj.rotation.y = Math.PI + 0.5; return true; })()`);
    await t.frames(SHOTS ? 90 : 10);
    await shots("wall", 40);

    // (a household at SUPPER, for the indoor-poses fix that came out of the Kollege: a family really seated at its table)
    await g(`(window.__interiors.room.leave(), true)`);
    await t.until(`__lulu3d.state === "footRun" && !window.__interiors.room`, "back out", 30000);
    await t.frames(10);
    await g(`(() => { ctx.homes.debug.scene("supper"); const h = ctx.homes.homes()[0], f = ctx.foot.pos; f.set(h.ap.x, 0.05, h.ap.z); ctx.foot.obj.position.copy(f); return true; })()`);
    await t.frames(4);
    await g(`(ctx.homes.debug.force.knock = "meal", ctx.homes.knock(0))`);
    for (let k = 0; k < 60 && !(await g(`L3.state === "interior"`)); k++) {
      const o = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
      if (o.length) { const i = o.findIndex(x => /Go in/.test(x)); await t.L(`document.querySelectorAll("#dialog .opt")[${Math.max(0, i)}].click()`); }
      else await t.tap(0);
      await t.frames(5);
    }
    if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.room() && __lulu3d.ctx.homes.debug.room().res.length > 0`, "inside the house, at supper", 60000)) return;
    for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`); await t.frames(6); }
    // (she walks over to the table: the play camera follows her there)
    await g(`(() => { const rt = window.__interiors.room, ps = rt.people.filter(p => p.pose && p.pose.sit); if (!ps.length) return false; let cx = 0, cz = 0; for (const p of ps) { cx += p.p.obj.position.x; cz += p.p.obj.position.z; } cx /= ps.length; cz /= ps.length; rt.lulu.obj.position.set(cx, 0, cz - 1.9); rt.lulu.obj.rotation.y = 0; return true; })()`);
    await t.frames(SHOTS ? 120 : 10);
    const sat = await g(`window.__interiors.room.people.filter(p => p.pose && p.pose.sit).map(p => p.id + "@" + p.p.obj.position.y.toFixed(2)).join(" ")`);
    t.check(`a household at supper: people seated at the table (${sat})`, sat.length > 0);
    await shots("supper", 40);
  },
};
