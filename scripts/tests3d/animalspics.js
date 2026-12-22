// 🐐 THE ANIMALS GET OUT — THE PICTURES (roadmap 89): how it MOVES, as strips of frames (→ smoke-shots/3d-animalspics-*.png with --shots).
// APICS=<parts> runs only those: poster, climb, roof, stray, rooms, car, held.
const Q = "&enable=world,town,life,atmos,storefronts,playershops,earn,foot,pins,homes,interiors,places,cityhall,law,underworld,secrets,moves,pets,farm,animals";
module.exports = {
  name: "animalspics", viewport: { width: 390, height: 844 }, hasTouch: true, query: Q,
  save2d: { totalCoins: 2000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: process.env.APICS_Q || "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, ONLY = (process.env.APICS || "").split(",").filter(Boolean), WIDE = !!process.env.APICS_WIDE;
    const step = async (n, fn) => { if (ONLY.length ? !ONLY.includes(n) : n.startsWith("r_")) return; try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const strip0 = async (name, n, gap) => { for (let i = 0; i < n; i++) { await t.shot(`${name}-${String(i).padStart(2, "0")}`); await t.frames(gap); } };
    if (WIDE) await t.page.setViewportSize({ width: 844, height: 390 });
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) { await g(`(ctx.town.load("midwood"), true)`); await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "models", 120000); await g(`ctx.town.enter({ town: "midwood", speed: 0 })`); await t.until(`__lulu3d.ctx.town.active`, "in"); }
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    if (ONLY.includes("car")) {
      await g(`(ctx.animals.take("Kneidel", "yankel"), true)`); await t.hold(7, 1); await t.frames(60); await strip0("car", 8, 8); await t.hold(7, 0);
      const h = await g(`(() => { const c = ctx.animals.debug.W.comp, v = new ctx.THREE.Vector3(); c.animal.bone("head").getWorldPosition(v); return { y: v.y - ctx.car.pos.y, where: ctx.animals.debug.W.where, clip: c.animal.clip }; })()`);
      t.check("the goat rides with its head over the door", h.y > 1.3 && h.where === "car", JSON.stringify(h)); return;
    }
    if (await g(`ctx.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); } await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot");
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time(${JSON.stringify(process.env.APICS_TIME || "afternoon")}), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
    await g(`(ctx.animals.debug.ST.force = { key: "x", name: "Latke", i: 99 }, true)`);
    const stand = (x, z, h) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0, ${z}); F.lulu.obj.position.set(${x}, 0, ${z}); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = ${h}; F.h = ${h}; if (ctx.cam && ctx.cam.free && ctx.cam.free.reset) ctx.cam.free.reset(${h}); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); if (ctx.animals.debug.W.comp) ctx.animals.debug.W.comp.placed = false; return true; })()`);
    const strip = async (name, n, gap) => { for (let i = 0; i < n; i++) { await t.shot(`${name}-${String(i).padStart(2, "0")}`); await t.frames(gap); } };
    const P = i => g(`(() => { const p = ctx.animals.debug.PAPER.posters()[${i}]; return p; })()`);
    await t.until(`__lulu3d.ctx.animals.debug.PAPER.posters().length > 4`, "the posters are up", 20000);
    // (she stands `d` m out from poster i, `off` m along the wall, turned `turn` from facing it: the wall runs away from the camera)
    const back = async (i, d = 4, off = 0, turn = 0) => { const p = await P(i); await stand(p.x + p.nx * d + p.nz * off, p.z + p.nz * d - p.nx * off, Math.atan2(-p.nx, -p.nz) + turn); await t.frames(10); return p; };
    await step("poster", async () => {
      await back(3, 3.4, 1.6, 0.35); await g(`(ctx.animals.take("Latke", "yankel"), ctx.animals.debug.M.hungry = 1.5, true)`); await t.frames(20);
      await strip("poster", 16, 14);
      t.check("the goat ate the poster", await g(`ctx.animals.debug.M.ate`) > 0, JSON.stringify(await g(`({ log: ctx.animals.debug.M.log, e: ctx.animals.debug.W.errand && ctx.animals.debug.W.errand.kind, c: ctx.animals.debug.W.comp && [ctx.animals.debug.W.comp.x, ctx.animals.debug.W.comp.z], her: [ctx.foot.pos.x, ctx.foot.pos.z] })`)));
    });
    await step("climb", async () => {
      await g(`(() => { const c = ctx.car.pos; return true; })()`);
      const c = await g(`(() => { const s = ctx.foot.debug.F.car.stub; return { x: s.x, z: s.z, h: s.h }; })()`);
      await stand(c.x + Math.sin(c.h) * 5.4 + Math.cos(c.h) * 2.6, c.z + Math.cos(c.h) * 5.4 - Math.sin(c.h) * 2.6, c.h + Math.PI + 0.3);
      await g(`(ctx.animals.along() || ctx.animals.take("Kneidel", "yankel"), ctx.animals.debug.M.hungry = 99, true)`); await t.frames(12);
      { const r = await g(`ctx.animals.debug.climb({ r: 14 })`); t.check("her car is climbable", !!r && r.hers && r.hood > 0.5, JSON.stringify(r)); const l = await g(`(() => { const c = ctx.animals.debug.W.comp, l = c.leash; return { w: l && l.w, vis: l && l.mesh.visible, hand: !!(l && l.who), ph: ctx.foot.phase, person: !!ctx.foot.obj.userData.person, sp: c.sp, st: c.style, busy: c.busy }; })()`); t.check("the rope", l.vis, JSON.stringify(l)); }
      await strip("climb", 12, 14);
    });
    // ③ the jobs (only when asked for: each needs `underworld` too): APICS=hunt | goose | hood | point
    const X = "ctx.animals.debug", UD = "ctx.underworld.debug", only = (n, fn) => ONLY.includes(n) ? step(n, fn) : null;
    const thief = async (dx, dz) => { await g(`(${UD}.UW.enc = null, ${UD}.force.dog = false, ctx.underworld.spawn("pickpocket"))`); await t.until(`!!__lulu3d.ctx.underworld.debug.E && !!__lulu3d.ctx.underworld.debug.E.p`, "a pickpocket", 20000); await g(`(() => { const E = ${UD}.E, F = ctx.foot.debug.F, h = F.lulu.obj.rotation.y; E.x = F.pos.x + Math.sin(h) * ${dz} + Math.cos(h) * ${dx}; E.z = F.pos.z + Math.cos(h) * ${dz} - Math.sin(h) * ${dx}; return true; })()`); };
    await only("hunt", async () => { await back(3, 3.6, 2, 1.3); await g(`(ctx.pets.adopt("dog", { free: true, look: "goofy" }), ${X}.JB.force.dog = true, true)`); await thief(0.6, 3); await t.until(`(__lulu3d.ctx.underworld.debug.E || {}).phase === "run"`, "he runs", 20000); await strip("hunt", 16, 12); });
    await only("goose", async () => { await back(3, 3.6, 2, 1.3); await g(`(ctx.animals.take("Mrs. Ganz", "yankel"), true)`); await t.frames(60); await t.shot("goose-side"); await thief(0.8, 9); await strip("goose", 14, 12); });
    await only("hood", async () => { const c = await g(`(() => { const s = ctx.foot.debug.F.car.stub; return { x: s.x, z: s.z, h: s.h }; })()`); await stand(c.x + Math.sin(c.h) * 4.6 + Math.cos(c.h) * 2.2, c.z + Math.cos(c.h) * 4.6 - Math.sin(c.h) * 2.2, c.h + Math.PI + 0.3); await g(`(ctx.animals.take("Mrs. Ganz", "yankel"), true)`); await t.frames(40); await g(`ctx.animals.guard()`); await strip("hood", 4, 30); });
    await only("point", async () => { const d = await g(`(() => { const h = ctx.homes.doors()[4]; ctx.secrets.debug.force(h.id, "fence"); return h; })()`); await g(`(ctx.pets.adopt("dog", { free: true, look: "goofy" }), true)`); const h = await g(`ctx.homes.debug.byId(${JSON.stringify(d.id)})`).catch(() => null); void h; await stand(d.ap.x + 5, d.ap.z + 3, Math.atan2(-5, -3)); await g(`(${X}.JB.noseT = 0.5, true)`); await strip("point", 10, 30); });
    for (const p of ONLY.filter(p => p.startsWith("r_"))) await step(p, async () => {
      const id = p.slice(2), pet = process.env.APICS_PET;
      await g(pet ? `(ctx.pets.adopt("${pet}", { free: true }), true)` : `(ctx.animals.take("Latke", "yankel"), true)`); await t.frames(20);
      await g(`(ctx.interiors[${JSON.stringify(id)}].enter({ from: "foot", exit: () => ctx.setState("footRun", { resume: true }) }), true)`);
      await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.animals.debug.D.id === ${JSON.stringify(id)} && !!__lulu3d.ctx.animals.debug.D.rt`, "in " + id, 9000);
      await t.until(`__lulu3d.ctx.animals.debug.D.answers > 0`, "somebody answers", 12000);
      await strip(p, 14, 48);
      t.check(id + ": the answer", true, JSON.stringify(await g(`({ log: ctx.animals.debug.D.log, said: ctx.animals.debug.D.said, chew: ctx.animals.debug.D.chewAt, e: ctx.animals.debug.W.errand && ctx.animals.debug.W.errand.kind })`)));
    });
    await step("stray", async () => {
      await g(`(ctx.animals.home(false), ctx.animals.debug.ST.force = { key: "y", name: "Latke", i: 5 }, true)`);
      await back(5, 4.6, 2, 0.35); await t.frames(20); await strip("stray", 10, 22);
      t.check("a loose goat stands by its poster", await g(`!!ctx.animals.debug.ST.comp`));
      await g(`(() => { const c = ctx.animals.debug.ST.comp; const F = ctx.foot.debug.F; F.pos.set(c.x + 1.6, 0, c.z + 1.2); return true; })()`); await t.frames(4);
      await t.shot("stray-rope-prompt");
    });
  },
};
