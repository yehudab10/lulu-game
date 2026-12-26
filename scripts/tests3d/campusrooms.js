// 🍊 KUMQUAT PARK — THE INSIDES (features/campus rooms.js + doors.js + keynote.js, ci/kumquat landing 2):
//   • THE DOORS: each building's doorway is walked into (walkIn) and ✋ works; shut out of hours / on Shabbos — the door says so
//   • THE VISITOR CENTRE + FLAGSHIP STORE: phonestore's OWN cards (one catalogue: the same prices, a buy is a phonestore buy),
//     Noa ASKS (a phone / a case / the keynote / not now), the park in miniature, a demo phone
//   • THE ATRIUM: Tova at reception ASKS; the lift is a badge reader that says no (a world lock, in one line)
//   • THE PITH: lunch for coins → 🍽️ Fed / ☕ Coffee through the perks engine; too few coins → nothing taken
//   • THE KEYNOTE HALL: a pure function of the shared clock (the same slide at the same second on any screen), the CEO on
//     stage only during a show, the screen counts down between shows, "one more thing"; none on Shabbos
//   • budgets: draw calls + triangles in each room
//   • pictures (CROOMS_SHOTS=1 [CROOMS_UPRIGHT=1]): 3d/docs/qa/campus-room-*.png
const path = require("path");
const SHOTS = !!process.env.CROOMS_SHOTS, UPRIGHT = !!process.env.CROOMS_UPRIGHT;
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
const S0 = 16000 + 2745;
const tag = UPRIGHT ? "upright" : "side";

module.exports = {
  name: "campusrooms",
  fast: !SHOTS,
  viewport: UPRIGHT ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=world,campus,foot,useit,atmos,interiors,phonestore,perks,together,apps",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const shot = async name => { if (!SHOTS) return; await g(`(ctx.foot && ctx.foot.debug && ctx.foot.debug.F && (ctx.foot.debug.F.goal = ""), true)`); await t.frames(30); await t.page.screenshot({ path: path.join(QA, `campus-room-${name}-${tag}.png`) }); };
    const L = `ctx.campus.debug`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);
    const st = () => g(`ctx.state`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${L}.LIFE.force.hour = 10, ${L}.LIFE.force.shut = false, true)`);
    await g(`(() => { const s = ${S0} - 30, p = ctx.world.road.point(s, 20, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 20; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild(s); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.campus.debug.C.spots.some(s => s.obj)`, "the park", 60000)) return;
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
    // put her 1 m outside a door, facing it
    const toDoor = id => g(`(() => { const D = ${L}.DOORS.find(d => d.id === ${JSON.stringify(id)}), f = ${L}.doors.frame(D), F = ctx.foot.debug.F; F.pos.set(f.x, 0, f.z); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = Math.atan2(-f.nx, -f.nz); return true; })()`);
    const enterRoom = async id => {
      await toDoor(id);
      await t.frames(4);
      await g(`(() => { const D = ${L}.DOORS.find(d => d.id === ${JSON.stringify(id)}); return ${L}.doors.enter(D), true; })()`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, "inside " + id, 60000);
    };
    const leave = async () => { await g(`(window.__interiors.room.leave(), true)`); for (let i = 0; i < 40 && await st() !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(4); } const ok = await t.until(`__lulu3d.state === "footRun"`, "back out", 30000); if (!ok) console.log("  LEAVE?", JSON.stringify(await g(`(() => { const r = window.__interiors && __interiors.room; return { st: ctx.state, dlg: ctx.dialogOpen, room: !!r, leaving: r && r.leaving, soft: r && r.soft, busy: r && r.busy, mode: !!(r && r.mode), disposed: r && r.disposed, ready: r && r.ready, id: r && r.def.id }; })()`))); return ok; };
    const budget = async name => { await t.frames(20); const air = await require("../lib/floating.js")(t, { room: true, below: 0.8 }); t.check(`${name}: no chair without legs, nothing hangs in the air`, air.length === 0, air.slice(0, 5).join(" | ")); const r = await g(`(() => { const r = ctx.renderer, rt = __interiors.room; r.info.autoReset = false; r.info.reset(); r.render(rt.set.scene, rt.set.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; return o; })()`); t.check(`budget: ${name} — ≤ 90 draws, ≤ 150 k triangles (the room's own pass)`, r.calls <= 90 && r.tris <= 150000, JSON.stringify(r)); console.log("  BUDGET", name, JSON.stringify(r)); return r; };
    const hot = (id) => g(`(() => { const h = __interiors.room.hots.find(h => h.id === ${JSON.stringify(id)}); if (!h) return null; Promise.resolve(h.action(__interiors.room, h)).catch(() => {}); return true; })()`);
    const optsNow = () => t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
    const pickOpt = re => t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`);
    const lines = async (max = 12) => { for (let i = 0; i < max; i++) { if (!await g(`ctx.dialogOpen`)) return; if (await t.L(`document.querySelectorAll("#dialog .opt").length > 0`)) return; await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(3); } };
    // (a tap only while a line is still up: a tap with nothing to read is ✋ — by the door that's "leave")
    const closeDlg = async () => { for (let i = 0; i < 12 && await g(`ctx.dialogOpen`); i++) { await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(2); if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } };

    // ── the doors ──
    await step("doors", async () => {
      const lab = await g(`${L}.DOORS.map(d => d.id).join()`);
      t.check("four doors: the visitor centre, the keynote hall, the atrium, the Pith", lab === "store,keynote,atrium,cafe", lab);
      await g(`(${L}.doors && (${L}.LIFE.force.shut = true), true)`);
      await toDoor("store"); await t.frames(4);
      await g(`(() => { const D = ${L}.DOORS[0]; ${L}.doors.enter(D); return true; })()`); await t.frames(10);
      t.check("Shabbos: the door is locked — she stays outside", await st() === "footRun");
      await g(`(${L}.LIFE.force.shut = false, true)`);
      t.check("open hours: the door is walked into (walkIn)", await g(`(() => { const ok = ${L}.doors.parkOpen(); return ok; })()`));
    });

    // ── 1. the visitor centre + flagship store ──
    await step("store", async () => {
      t.check("in through the visitor centre's doorway", await enterRoom("store"));
      t.check("…it's the visitor centre", await g(`__interiors.room.def.id`) === "campusStore");
      const r = await t.L(`({ hots: __interiors.room.hots.map(h => h.id), phones: Object.keys(__interiors.room.data.phones || {}) })`);
      t.check("inside: the phones table, Noa, the demo, the park in miniature, the apps wall", ["phones", "maven", "demo", "model", "apps"].every(h => r.hots.includes(h)), JSON.stringify(r.hots));
      t.check("one phone on a stand per model of phonestore's table", r.phones.length === 4, JSON.stringify(r.phones));
      await budget("the store");
      await shot("store");
      await hot("phones"); await t.frames(10);
      const card = await t.L(`(() => { const c = document.querySelector(".shops-card"); return c ? { tiles: c.querySelectorAll(".dp-opt").length, title: (c.querySelector(".dp-title") || {}).textContent } : null; })()`);
      t.check("the phones card IS phonestore's: its four phones, its title", !!card && card.tiles === 4 && /KUMQUAT/.test(card.title || ""), JSON.stringify(card));
      await shot("store-card");
      const c0 = await coins(), b = await g(`ctx.phonestore.buy("k7")`), c1 = await coins();
      t.check("a buy here is phonestore's buy (300 for the 7)", b.ok && c0 - c1 === 300 && await g(`ctx.phonestore.model().id === "k7"`), JSON.stringify({ b, c0, c1 }));
      await t.L(`import("./js/features/shops/card.js").then(m => (m.closeCard(), true))`); await t.frames(6);
      await hot("maven"); await lines();
      const o = await optsNow();
      t.check("Noa ASKS: a phone, a case, the keynote, not now", o.length === 4 && /phone/i.test(o[0]) && /case/i.test(o[1]) && /keynote/i.test(o[2]) && /not now/i.test(o[3]), JSON.stringify(o));
      await pickOpt(/keynote/i); await t.frames(4); await closeDlg();
      t.check("…and walks back out", await leave());
    });

    // ── 2. the atrium ──
    await step("atrium", async () => {
      t.check("in through the atrium's doorway", await enterRoom("atrium"));
      t.check("…it's the atrium", await g(`__interiors.room.def.id`) === "campusAtrium");
      await budget("the atrium");
      await shot("atrium");
      await hot("tova"); await lines();
      const o = await optsNow();
      t.check("Tova ASKS: the keynote, working here, what's where, not now", o.length === 4 && /not now/i.test(o[3]), JSON.stringify(o));
      await pickOpt(/not now/i); await t.until(`!__lulu3d.ctx.dialogOpen`, "Tova's menu shut", 8000); await t.frames(4);
      await hot("lift");
      t.check("the lift's badge reader says no in one line (a world lock)", await t.until(`__lulu3d.ctx.dialogOpen && /badge/i.test((document.querySelector("#dialog") || {}).textContent || "")`, "the lift's line", 8000));
      await closeDlg();
      t.check("…and walks back out", await leave());
    });

    // ── 3. the Pith ──
    await step("cafe", async () => {
      t.check("in through the Pith's doorway", await enterRoom("cafe"));
      await budget("the Pith");
      await shot("cafe");
      const c0 = await coins();
      await hot("counter"); await lines();
      await pickOpt(/grain bowl/i); await t.frames(6); await closeDlg();
      const c1 = await coins();
      t.check("a grain bowl: 18 coins and 🍽️ Fed", c0 - c1 === 18 && await g(`!!(ctx.perks && ctx.perks.has("fed"))`), JSON.stringify({ c0, c1 }));
      await t.L(`import("./js/core/save.js").then(m => { m.wallet.spend(Math.max(0, Math.round(m.wallet.coins) - 3)); return true; })`);
      const c2 = await coins();
      await hot("counter"); await lines();
      await pickOpt(/cold brew/i); await t.frames(6); await closeDlg();
      t.check("too few coins for the brew: nothing taken, no boost", await coins() === c2 && !await g(`!!(ctx.perks && ctx.perks.has("coffee"))`));
      await t.L(`import("./js/core/save.js").then(m => { m.wallet.add(500); return true; })`);
      t.check("…and walks back out", await leave());
    });

    // ── 4. the keynote hall ──
    await step("keynote", async () => {
      const A = await g(`(() => { const K = ${L}.KEY, T = 7200 * 900 + 100; const a = ctx.campus.keynote(T), b = ctx.campus.keynote(T); return { a: [a.on, a.slide, a.deck[a.slide].big], same: JSON.stringify(a) === JSON.stringify(b), off: ctx.campus.keynote(7200 * 900 + K.len + 5).on }; })()`);
      t.check("the show is a pure function of the shared clock (the same slide at the same second)", A.same && A.a[0] === true && A.off === false, JSON.stringify(A));
      await g(`(${L}.KEY.force.t = 7200 * 900 + 18 + 38 * 1 + 2, true)`);
      t.check("in through the keynote hall's doorway", await enterRoom("keynote"));
      await t.frames(10);
      const S = await g(`(() => { const r = __interiors.room; return { ceo: r.byId.ceo.p.obj.visible, crew: r.byId.crew.p.obj.visible, key: r.data.screenKey, crowd: Object.values(r.data.rigs).reduce((a, R) => a + (R.count || 0), 0) }; })()`);
      t.check("during a show: the CEO on stage, the crew off, the screen on a slide", S.ceo && !S.crew && /^s900:1:slides/.test(S.key), JSON.stringify(S));
      await budget("the keynote hall (full)");
      await shot("keynote");
      const n = await g(`(() => { const d = ctx.campus.keynote(7200 * 900).deck; return d.findIndex(s => s.more); })()`);
      await t.L(`import("./js/core/ctx.js").then(m => { window.__more = 0; m.on("campus:onemore", () => window.__more++); return true; })`);
      await g(`(${L}.KEY.force.t = 7200 * 900 + 18 + 38 * ${n} + 1, true)`);
      t.check("\"one more thing\": the crowd's ooh", await t.until(`window.__more >= 1`, "one more thing", 8000));
      await shot("keynote-more");
      await g(`(${L}.KEY.force.t = 7200 * 900 + 600, true)`); await t.frames(6);
      const B = await g(`(() => { const r = __interiors.room; return { ceo: r.byId.ceo.p.obj.visible, crew: r.byId.crew.p.obj.visible, key: r.data.screenKey }; })()`);
      t.check("between shows: no CEO, the crew tapes the marks, the screen counts down", !B.ceo && B.crew && /^c/.test(B.key), JSON.stringify(B));
      await g(`(${L}.LIFE.force.shut = true, ${L}.KEY.force.t = 7200 * 900 + 100, true)`); await t.frames(6);
      t.check("Shabbos: no show", await g(`!__interiors.room.byId.ceo.p.obj.visible`));
      await g(`(${L}.LIFE.force.shut = false, ${L}.KEY.force.t = null, true)`);
      t.check("…and walks back out", await leave());
    });
  },
};
