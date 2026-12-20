// 💼 WORKING AT KUMQUAT (features/campus corp.js + work.js on ci/corporate's ctx.corp, ci/kumquat landing 4):
//   • Kumquat is a company on ctx.corp: its own ladder names (Maven · Campus guide · Keynote crew · Engineer · CEO), books
//   • five pieces of played work, one a rung, each with run() staged in the park's room she's in
//   • Tova's "Working here" in the atrium opens corporate's desk for Kumquat (she speaks for it)
//   • a shift in the atrium: three pieces of Kumquat's work, the books move; a CEO's shift can include the board meeting
const S0 = 16000 + 2745;
module.exports = {
  name: "campusjobs",
  fast: true,
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=world,campus,foot,useit,atmos,interiors,phonestore,perks,together,corporate,careers",
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const L = `ctx.campus.debug`, C = `ctx.corp`, CD = `ctx.corp.debug`, D = `ctx.careers.debug`, room = `window.__interiors.room`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await step("the company", async () => {
      t.check("ctx.corp is there", await g(`!!ctx.corp && !!ctx.corp.addCompany`));
      const co = await g(`${C}.company("kumquat")`);
      t.check("Kumquat is a company on ctx.corp, its own ladder", !!co && co.ladder.join() === "Maven,Campus guide,Keynote crew,Engineer,CEO" && co.deskWho === "Tova (reception)", JSON.stringify(co && co.ladder));
      const ids = await g(`(${CD}.CALLS.kumquat || []).map(c => c.id + ":" + (c.min || 1) + ":" + (typeof c.run))`);
      t.check("five pieces of Kumquat work, one a rung, each staged by its own run()", ids.length === 5 && ids.every(s => /:function$/.test(s)), JSON.stringify(ids));
      const b = await g(`${C}.books("kumquat")`);
      t.check("Kumquat's books (seeded: the same on every screen)", !!b && b.income > 0 && b.rep > 0, JSON.stringify(b));
    });
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${L}.LIFE.force.hour = 10, ${L}.LIFE.force.shut = false, true)`);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, ${CD}.CF.force.shut = false, true)`);
    await g(`(() => { const s = ${S0} - 30, p = ctx.world.road.point(s, 20, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 20; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild(s); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.campus.debug.C.spots.some(s => s.obj)`, "the park", 60000)) return;
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
    await g(`(() => { const D = ${L}.DOORS.find(d => d.id === "atrium"), f = ${L}.doors.frame(D), F = ctx.foot.debug.F; F.pos.set(f.x, 0, f.z); F.lulu.obj.position.copy(F.pos); ${L}.doors.enter(D); return true; })()`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "campusAtrium"`, "the atrium", 60000)) return;
    const drive = async (expr, label, max = 600) => {
      await g(`(window.__cdone = 0, Promise.resolve(${expr}).then(() => { window.__cdone = 1; }, e => { window.__cdone = 2; window.__cerr = String(e && e.stack || e); }), true)`);
      const seen = [];
      for (let i = 0; i < max && !(await g(`window.__cdone`)); i++) { if (await g(`ctx.dialogOpen`)) { const o = await t.L(`(document.querySelector("#dialog") || {}).textContent.slice(0, 140)`); if (o && seen[seen.length - 1] !== o) seen.push(o); await t.tap(0); } await t.frames(3); }
      console.log("  MENUS", JSON.stringify(seen).slice(0, 600));
      const d = await g(`window.__cdone`);
      t.check(`${label}: finished`, d === 1, d === 2 ? await g(`window.__cerr`) : "still running");
    };
    await step("the desk", async () => {
      await g(`(() => { const h = ${room}.hots.find(h => h.id === "tova"); Promise.resolve(h.action(${room}, h)).catch(() => {}); return true; })()`);
      for (let i = 0; i < 10; i++) { if (await t.L(`document.querySelectorAll("#dialog .opt").length > 0`)) break; await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(3); }
      await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => /working/i.test(b.textContent)); b.click(); b.click(); return true; })()`);
      await t.frames(12);
      for (let i = 0; i < 10; i++) { if (await t.L(`document.querySelectorAll("#dialog .opt").length > 0`)) break; await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(3); }
      const txt = await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`), o = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
      t.check("Tova's 'Working here' opens corporate's desk for Kumquat (a menu, not the bell)", o.length >= 2 && !/BACK AT/i.test(txt), JSON.stringify({ o, txt: txt.slice(0, 120) }));
      for (let k = 0; k < 12 && await g(`ctx.dialogOpen`); k++) { await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].pop(); if (b) { b.click(); b.click(); } return true; })()`); await t.frames(4); if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
    });
    await step("a shift", async () => {
      await g(`(() => { const s = ${D}.S(); if (!s.roles.corp) ${D}.hire("corp"); s.roles.corp.rank = 5; s.roles.corp.sp = 0; ${CD}.SAVE.job = "kumquat"; ${D}.ledger().by = {}; ${D}.ledger().coins = 0; return true; })()`);
      const j = await g(`${C}.job()`);
      t.check("her job: Kumquat, its own rung name", !!j && j.co === "kumquat" && j.title === "CEO", JSON.stringify(j));
      await t.L(`import("./js/core/ctx.js").then(m => { window.__kw = []; m.on("corp:work", e => window.__kw.push(e)); return true; })`);
      const fx0 = await g(`(${CD}.SAVE.fx.kumquat || []).length`);
      await g(`(${CD}.CF.force.desk = 0, ${CD}.CF.force.my = 0, true)`);
      await drive(`${C}.desk(${room}, "kumquat")`, "a Kumquat shift");
      const kw = await g(`window.__kw.filter(e => e.co === "kumquat")`);
      t.check("a shift in the atrium: three pieces of Kumquat's own work", kw.length === 3 && kw.every(e => /^kq_/.test(e.id)), JSON.stringify(kw));
      t.check("…and the books moved", (await g(`(${CD}.SAVE.fx.kumquat || []).length`)) > fx0);
    });
  },
};
