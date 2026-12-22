// 🔦 features/secrets — PICTURES (golden rule 12): a find revealed in a house and her 📱 notes row, on a phone held
// upright (390×844), a phone sideways (844×390) and a desktop (1280×720). Saved with --shots as 3d-secretspics-*.png.
// Checks: her line and the notes fit on screen (nothing cut off), the find is in the picture.
module.exports = {
  name: "secretspics",
  viewport: { width: 1280, height: 720 },
  fast: "real",     // (real time, few draws: core/testclock.js › REAL)
  query: "&enable=town,life,law,atmos,storefronts,phone,places,foot,homes,houseitems,react,interiors,seasons,secrets&secrets=1",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    const D = `ctx.secrets.debug`, C = `ctx.homes.debug.VISIT.cur`;
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active`, "into Midwood", 8000)) return;
    }
    if (await g(`L3.state`) !== "footRun") await g(`(ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), ${D}.reset(), true)`);
    const sizes = [[390, 844, "upright"], [844, 390, "sideways"], [1280, 720, "desktop"]];
    // a quiet house: nobody grown-up in the way (the scene pinned to a quiet weekday); the crates, then the blackmail file
    for (const [kind, ht, di] of [["crates", "classic", 2], ["blackmail", "newbuild", 3]]) {
    const key = await g(`ctx.homes.doors()[${di}].id`);
    await g(`(${D}.reset(), ${D}.force(${JSON.stringify(key)}, ${JSON.stringify(kind)}, ${kind === "crates" ? '"ring"' : "null"}), ctx.homes.debug.htype(${JSON.stringify(ht)}), ctx.homes.debug.scene("quiet"), true)`);
    const h = await g(`ctx.homes.household(${JSON.stringify(key)})`);
    await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
    await t.frames(4);
    await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "door")`);
    if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, "inside", 60000)) return;
    await t.frames(20);
    t.check("the find is staged", await g(`!!${D}.house.cur && ${D}.house.cur.rt === ${C}.rt`));
    const hot = await g(`(() => { const h = ${C}.rt.hots.find(q => q.id === "sx_tell"); return h ? { x: h.x, z: h.z } : null; })()`);
    if (!hot) return;
    await g(`(() => { const r = ${C}.rt; r.lulu.obj.position.set(${hot.x}, 0, ${hot.z}); r.vel.set(0, 0, 0); return true; })()`);
    await t.frames(20);
    // the ✋ (before), on each screen
    for (const [w, hh, n] of sizes) { await t.page.setViewportSize({ width: w, height: hh }); await t.frames(16); await t.shot(`${kind}-tell-${n}`); }
    await g(`(() => { const r = ${C}.rt, h = r.hots.find(q => q.id === "sx_tell"); h.action(r); return true; })()`);
    await t.frames(40);
    for (const [w, hh, n] of sizes) {
      await t.page.setViewportSize({ width: w, height: hh }); await t.frames(14);
      const fit = await t.L(`(() => { const b = [...document.querySelectorAll(".bubble, .sp-bubble, [class*=bubble]")].filter(e => e.offsetParent && /Kumquats|stencils|NOT cheese|Photos|hydrant/.test(e.textContent)); if (!b.length) return "none"; const r = b[0].getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1 ? "in" : "cut"; })()`);
      t.check(`${n}: her line is on screen (${fit})`, fit !== "cut");
      await t.shot(`${kind}-reveal-${n}`);
    }
    await g(`(() => { const c = ${C}; c.V.exit = "door"; c.rt.leave(); return true; })()`);
    await t.until(`__lulu3d.state === "footRun"`, "back outside", 30000);
    await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
    }
    await g(`ctx.homes.debug.scene(null)`);
    // her 📱 notes
    for (const [w, hh, n] of sizes) {
      await t.page.setViewportSize({ width: w, height: hh }); await t.frames(10);
      await g(`ctx.phone.openPhone("messages", { pin: "secrets" })`);
      await t.frames(20);
      const ok = await t.L(`(() => { const n = document.querySelector(".sc-note"); if (!n) return "none"; const r = n.getBoundingClientRect(); return r.width > 150 && r.right <= innerWidth + 1 ? "ok" : "cut"; })()`);
      t.check(`${n}: the notes row reads (${ok})`, ok === "ok");
      await t.shot(`notes-${n}`);
      await g(`ctx.phone.closePhone()`); await t.frames(6);
    }
  },
};
