// 🍊 KUMQUAT PARK (features/campus, ci/kumquat): the phone maker's corporate park at its own exit on the highway lap.
//   • THE PLACE: one code-built model at lap metre 2745 (right side, the same every lap): the lot is asphalt she drives on +
//     parks in, the park is grounds she walks (past the highway's fence line), on the 📱 Map; inside the triangle budget
//   • ITS EXIT: the sign 190 m before (and for the other way), clear of the Lookout + Midwood's exit boards
//   • LIFE ON THE WORLD CLOCK: the staff on the walks by the hour (the same answer twice), nobody at night or on Shabbos
//   • RAFI: at his booth; he waves and says one line when she walks up (a bubble — no pop-up)
//   • THE PLOTS: three serviced pads for ci/corporate (ctx.campus.plots(), claim())
//   • THE SWITCH + Dina's mode
//   • pictures (CAMPUS_SHOTS=1 [CAMPUS_UPRIGHT=1] [CAMPUS_TIER=low] [CAMPUS_DESK=1]): 3d/docs/qa/campus-*.png
const path = require("path");
const SHOTS = !!process.env.CAMPUS_SHOTS, UPRIGHT = !!process.env.CAMPUS_UPRIGHT, DESK = !!process.env.CAMPUS_DESK, TIER = process.env.CAMPUS_TIER || "medium";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
const S0 = (SHOTS ? 0 : 16000) + 2745;
const tag = (UPRIGHT ? "upright" : DESK ? "desk" : "side") + (TIER !== "medium" ? "-" + TIER : "");

module.exports = {
  name: "campus",
  fast: !SHOTS,
  viewport: DESK ? { width: 1280, height: 720 } : UPRIGHT ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: !DESK,
  query: "&enable=world,campus,foot,useit,atmos" + (SHOTS ? ",highwaylook,horizon" : ""),
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: TIER }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const shot = async name => { if (!SHOTS) return; await g(`(ctx.foot && ctx.foot.debug && ctx.foot.debug.F && (ctx.foot.debug.F.goal = ""), true)`); await t.frames(SHOTS ? 40 : 4); await t.page.screenshot({ path: path.join(QA, `campus-${name}-${tag}.png`) }); };
    const carAt = (s, d = 5.25) => g(`(() => { const s = ${s}, p = ctx.world.road.point(s, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild && ctx.world.prebuild(s); ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    const L = `ctx.campus.debug`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${L}.LIFE.force.hour = 9, ${L}.LIFE.force.shut = false, true)`);
    await carAt(S0 - 190);

    // ── the place ──
    await step("place", async () => {
      t.check("the park is built at lap metre 2745 (the same place every lap)", await t.until(`__lulu3d.ctx.campus.debug.C.spots.some(s => Math.abs(s.s - ${S0}) < 1 && s.obj)`, "the park's chunk", 60000));
      const P = await t.L(`import("./js/world.js").then(m => { const ctx = __lulu3d.ctx; const sp = ctx.campus.debug.C.spots.find(s => Math.abs(s.s - ${S0}) < 1), w = ctx.campus.debug.local(sp, 0, -56, {});
        return { lot: m.pavedAt(${S0}, 25), park: m.pavedAt(${S0}, 120), road: m.pavedAt(${S0}, 3), off: m.pavedAt(${S0} + 300, 30), far: m.pavedAt(${S0}, 260),
        res: ctx.world.reserved.some(r => r.s0 <= ${S0} - 110 && r.s1 >= ${S0} + 110 && r.side === 1 && r.dMax > 190),
        free: ctx.foot.bounds.free.some(f => f(w.x, w.z)) }; })`);
      t.check("the lot is asphalt she drives on, the park is grounds she walks, the road + the fields beside it are untouched", P.lot === 2 && P.park === 1 && P.road === 0 && P.off === 0 && P.far === 0, JSON.stringify(P));
      t.check("the trees are kept off it; the highway's fence line has a hole there (the lawn is 130 m out)", P.res && P.free, JSON.stringify(P));
      const B = await g(`(() => { const b = ${L}.built(), o = ${L}.C.spots.find(s => s.obj).obj; return { tris: b.tris, total: Object.values(b.tris).reduce((a, n) => a + n, 0), meshes: o.children.filter(c => c.isMesh).map(c => c.name), solid: b.solid.length }; })()`);
      t.check("one model: the static park, the glass, the signs atlas, the staff's parked cars (+ the food truck and its sign)", ["CampusStatic", "CampusGlass", "CampusSigns", "CampusCars", "CampusTruck", "CampusTruckSign"].every(n => B.meshes.includes(n)) && B.meshes.length === 6, B.meshes.join());
      const TREE = await t.L(`import("./js/core/seethrough.js").then(m => { let o = null; __lulu3d.ctx.scene.traverse(x => { if (x.name === "CampusStatic") o = x; }); if (!o) return null; const c = o.geometry.attributes.color; let n = 0; for (let i = 0; i < c.count; i++) if (c.getX(i) > 3) n++; return { cut: m.isSeeThrough(o.material), n, all: c.count }; })`);
      t.check("the park's trees are cut away between the lens and her, like every tree", !!TREE && TREE.cut && TREE.n > 500 && TREE.n < TREE.all / 2, JSON.stringify(TREE));
      t.check("inside the budget: ≤ 48 k triangles for the whole park", B.total <= 48000, JSON.stringify(B.tris) + " = " + B.total);
      t.check("its buildings are solid (colliders round the walls)", B.solid > 150, String(B.solid));
      // (ci/glowup2: the glass is one-sided — a pane wound the wrong way round is a hole one looks through the building by)
      const W = await g(`(() => { const o = ${L}.C.spots.find(s => s.obj).obj.getObjectByName("CampusGlass"), P = o.geometry.attributes.position.array, cx = 0, cz = -56; let inn = 0, out = 0, bad = 0; const where = [];
        for (let i = 0; i < P.length; i += 9) { const ux = P[i + 3] - P[i], uy = P[i + 4] - P[i + 1], uz = P[i + 5] - P[i + 2], vx = P[i + 6] - P[i], vy = P[i + 7] - P[i + 1], vz = P[i + 8] - P[i + 2], nx = uy * vz - uz * vy, nz = ux * vy - uy * vx, A = Math.hypot(nx, nz);
          const x = (P[i] + P[i + 3] + P[i + 6]) / 3 - cx, z = (P[i + 2] + P[i + 5] + P[i + 8]) / 3 - cz; if (A < 1 || Math.abs(x) < 24) continue; const R = Math.hypot(x / 72, z / 47); if (R < 0.8 || R > 1.25 || z > 48 || Math.abs(z) < 6) continue;          // (not the hall's drum, the cafeteria's + the lab's fronts)
          const f = nx * x + nz * z; if (R < 1) { inn++; if (f > 0) { bad++; where.push([Math.round(x + cx), Math.round(z + cz)]); } } else { out++; if (f < 0) { bad++; where.push([Math.round(x + cx), Math.round(z + cz)]); } } } return { inn, out, bad, where }; })()`);
      t.check(`the Rind's glass faces out on both sides (${JSON.stringify(W)})`, W.inn > 100 && W.out > 100 && W.bad === 0, JSON.stringify(W));
      const pin = await g(`(ctx.pins && ctx.pins.list ? ctx.pins.list() : []).find(p => p.id === "hw:campus") || null`);
      t.check("on the 📱 Map: one entry, on the highway at its lap metre", !!pin && pin.lap === 2745, JSON.stringify(pin));
      const pl = await g(`ctx.places.at("campus").filter(s => Math.abs(s - ${S0}) < 1).length`);
      t.check("a pull-in place every lap (world/places registry)", pl === 1, String(pl));
    });

    // ── the exit's signs (and nobody else's in the way) ──
    await step("signs", async () => {
      const R = await g(`(() => { const r = ctx.world.reserved.filter(r => r.side === 1 && r.s1 > ${S0} - 130 && r.s0 < ${S0} + 130 && !(r.s0 <= ${S0} - 110 && r.s1 >= ${S0} + 110)); return r.map(r => [Math.round(r.s0), Math.round(r.s1), r.dMin, r.dMax]); })()`);
      t.check("no other set piece on the right inside the park's stretch", R.every(r => r[3] <= 14), JSON.stringify(R));
    });

    // ── people on the world clock ──
    await step("life", async () => {
      await carAt(S0 - 30, 18);
      t.check("the staff are on the walks at 9 am", await t.until(`__lulu3d.ctx.campus.debug.LIFE.drawn > 6`, "the crowd", 30000), String(await g(`${L}.LIFE.drawn`)));
      t.check("Rafi is at his booth", await g(`!!${L}.LIFE.guard`));
      const night = await g(`(${L}.LIFE.force.hour = 23.5, true)`); await t.frames(4);
      t.check("nobody on the walks at night", (await g(`${L}.LIFE.drawn`)) === 0);
      await g(`(${L}.LIFE.force.hour = 12, ${L}.LIFE.force.shut = true, true)`); await t.frames(4);
      t.check("Shabbos / Yom Tov: nobody comes in", (await g(`${L}.LIFE.drawn`)) === 0);
      t.check("…and the park says it's shut", await g(`ctx.campus.shut() === true && ctx.campus.open() === false`));
      await g(`(${L}.LIFE.force.hour = 12.5, ${L}.LIFE.force.shut = false, true)`); await t.frames(6);
      const vis = await g(`(() => { const sp = ${L}.C.spots.find(s => s.obj); return !!(sp.truck && sp.truck.visible); })()`);
      t.check("the food truck is on the plaza at lunch", vis);
      await g(`(${L}.LIFE.force.hour = 9, true)`); await t.frames(4);
    });

    // ── the budget on the approach + in the lot (the game scene's own pass: draws + triangles) ──
    await step("budget", async () => {
      const pass = () => g(`(() => { const r = ctx.renderer; r.info.autoReset = false; r.info.reset(); r.render(ctx.scene, ctx.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; return o; })()`);
      const out = {};
      for (const [k, s, d] of [["approach", S0 - 160, 5.25], ["lot", S0 - 20, 30]]) { await carAt(s, d); await t.frames(30); out[k] = await pass(); }
      await g(`(${L}.SWITCH.on = true, true)`);
      console.log("  BUDGET", JSON.stringify(out));
      t.check("the approach + the lot stay inside the look budget (≤ 420 draws, ≤ 900 k triangles a pass with the park + its people)", Object.values(out).every(o => o.calls <= 420 && o.tris <= 900000), JSON.stringify(out));
      await carAt(S0 - 30, 18); await t.frames(10);
    });

    // ── on foot: Rafi waves her toward the visitor centre ──
    await step("rafi", async () => {
      await g(`(() => { ctx.car.vx = ctx.car.vz = 0; ctx.foot.start("parked", { noIntro: true }); return true; })()`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
      await t.L(`import("./js/core/ctx.js").then(m => { window.__cg = []; m.on("campus:guard", e => window.__cg.push(e.line)); return true; })`);
      await g(`(${L}.LIFE.said = 0, true)`);
      await g(`(() => { const sp = ${L}.LIFE.spot, w = ${L}.local(sp, 1.2, 24.6, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.copy(F.pos); return true; })()`);
      const said = await t.until(`window.__cg.length >= 1`, "Rafi's line", 20000);
      t.check("Rafi says one line when she walks up (a bubble)", said, said ? "" : JSON.stringify(await g(`(() => { const G = ${L}.LIFE.guard, F = ctx.foot; return { g: !!G, d: G && F.pos ? Math.hypot(F.pos.x - G.p.obj.position.x, F.pos.z - G.p.obj.position.z) : null, said: ${L}.LIFE.said, st: ctx.state, act: F.active, err: ${L}.C.err }; })()`)));
      t.check("…no pop-up", await g(`!ctx.dialogOpen`));
      await shot("rafi");
      // walk the lawn: she's allowed past the highway's fence line here
      await g(`(() => { const sp = ${L}.C.spots.find(s => s.obj), w = ${L}.local(sp, 0, -30, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.copy(F.pos); return true; })()`);
      await t.frames(30);
      const at = await g(`(() => { const sp = ${L}.C.spots.find(s => s.obj), p = ${L}.toLocal(sp, ctx.foot.pos.x, ctx.foot.pos.z, {}); return [+p.x.toFixed(1), +p.z.toFixed(1)]; })()`);
      t.check("she can stand on the lawn 100 m from the road (not pushed back to the fence)", Math.abs(at[1] + 30) < 3, JSON.stringify(at));
      await shot("lawn");
    });

    // ── the plots for ci/corporate ──
    await step("plots", async () => {
      const P = await g(`ctx.campus.plots().map(p => ({ id: p.id, w: p.w, ok: p.claim("acme"), again: p.claim("other"), company: ctx.campus.plots().find(q => q.id === p.id).company }))`);
      t.check("three serviced plots; a company can claim one, and it stays its own", P.length === 3 && P.every(p => p.ok && !p.again && p.company === "acme"), JSON.stringify(P));
    });

    // ── pictures from the road + the air, day + night ──
    if (SHOTS) await step("pictures", async () => {
      await g(`(ctx.foot.active && ctx.foot.debug.F && ctx.foot.debug.F.stub ? true : true)`);
      await g(`(() => { try { ctx.foot.end && ctx.foot.end(); } catch (e) {} return true; })()`);
      await carAt(S0 - 150); await t.frames(60); await shot("approach");
      await carAt(S0 - 40); await t.frames(30); await shot("lot");
      await carAt(S0 - 260); await t.frames(30); await shot("sign");
      await g(`(ctx.atmos.debug.time("night"), true)`); await carAt(S0 - 150); await t.frames(30); await shot("approach-night");
      const N = await g(`(() => { const sp = ${L}.C.spots.find(s => s.obj); return sp.glass.material.emissiveIntensity; })()`);
      t.check("at night the windows are lit", N > 0.5, String(N));
      await g(`(ctx.atmos.debug.time("noon"), true)`);
    });

    // ── the switch + Dina ──
    await step("switch", async () => {
      await g(`(${L}.SWITCH.on = false, true)`);
      const P = await t.L(`import("./js/world.js").then(m => m.pavedAt(${S0}, 25))`);
      t.check("switch off: the ground goes back to grass", P === 0, String(P));
      await g(`(${L}.SWITCH.on = true, true)`);
    });
  },
};
