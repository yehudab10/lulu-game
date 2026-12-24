// 💼 AT A BIG JOB (ci/polish-connect part 15, found by playing): the piano doesn't get to Midwood because she closed the game; leaning on a parked car is one bump; with
// four straps on, the goal line says what's next; while she's at the job nothing else asks for her; nobody with a clipboard appears out of the air beside her.
module.exports = {
  name: "jobsbusy", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,foot,town,interiors,homes,phone,realestate,bigjobs,wrecks,outwork,law,connect,talk&randomCalls=0&shabbosDate=2026-12-22T14:00&seasonDate=2026-12-22T14:00",
  save2d: { totalCoins: 20000, cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, worldHome: { starts: 25, drives: 19, wayHint: 1 } } },
  async run(t) {
    const g = t.game, D = "ctx.bigjobs.debug", step = async (n, fn) => { try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const start = async () => { await t.click(/PLAY/); return t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos && __lulu3d.ctx.town.active`, "on foot", 90000); };
    if (!await start()) return;
    await step("pure", async () => {
      const b = await t.L(`import("./js/features/bigjobs/tow.js").then(m => { const C = __lulu3d.ctx, j = C.bigjobs.debug.take("piano"); Object.assign(j, { step: "tow", tied: [true, true, true, true], tune: 0.9 }); const o = []; m.T.hitT = -9; for (let i = 0; i < 120; i++) m.bump({ impact: 1.2, kind: "car" }); o.push(j.tune); m.bump({ impact: 9, kind: "car" }); o.push(j.tune); for (let i = 0; i < 120; i++) m.bump({ impact: 9, kind: "car" }); o.push(j.tune); C.bigjobs.debug.drop(); return o; })`);
      t.check("leaning on a parked car takes nothing, a real bump is one bump", b[0] === 0.9 && b[1] < 0.9 && b[1] > 0.6 && b[2] === b[1], JSON.stringify(b));
      const r = await t.L(`import("./js/features/bigjobs/piano.js").then(m => { const d = { x: 0, z: 0 }, J = far => ({ step: "tow", p: [0, 9000], far }), a = J(40), b = J(5000), c = J(40), e = J(0); return [m.rolled(a, 30, 30, d), a.step, m.rolled(b, 30, 30, d), b.step, m.rolled(c, 30, 30, null), c.p[1], m.rolled(e, 0, 8990, d), e.far]; })`);
      t.check("suddenly in Midwood after forty meters of towing: it's still with Yossel; after five kilometers it isn't; the road counts", !r[0] && r[1] === "load" && r[2] && r[3] === "tow" && r[4] && r[5] === 9000 && r[6] && r[7] === 10, JSON.stringify(r));
    });
    await step("a fresh start in the middle of the tow", async () => {
      await g(`(Object.assign(${D}.take("piano"), { step: "tow", tied: [true, true, true, true], p: [-541, 11519], far: 0 }), true)`);
      await t.L(`import("./js/core/save.js").then(s => { s.saveNow(); s.flushShared && s.flushShared(); return 1; })`); if (!await t.boot(module.exports.query) || !await start()) return;
      const back = await t.until(`__lulu3d.ctx.bigjobs.job.step === "load"`, "the trailer is back at the curb in Lakewood", 20000); await t.frames(30);
      t.check("she closes the game while towing: the piano stays in Lakewood, all four straps on, and Yossel writes", back && await g(`ctx.bigjobs.job.tied.every(Boolean) && ctx.phone.inbox.msgs.some(m => /the piano didn't/.test(m.msg))`));
      t.check("…and the goal line asks for the car, not for a fifth strap", /Bring the car/.test(await t.L(`(document.querySelector(".bj-chip") || { dataset: {} }).dataset.t || ""`)));
    });
    await step("busy", async () => {
      const far = await g(`ctx.engaged()`); await g(`(Object.assign(ctx.bigjobs.job, { step: "up" }), true)`); await t.frames(30);
      const d = await t.L(`import("./js/features/bigjobs/piano.js").then(m => m.door())`); await g(`(() => { const p = ctx.foot.pos; p.x = ${d.x} + 1; p.z = ${d.z} + 1; return 1; })()`); await t.frames(30);
      t.check("a job she only carries around leaves the world alone; at its door she is busy", far !== "bigjob" && (await g(`ctx.engaged()`)) === "bigjob", `${far} → ${await g(`ctx.engaged()`)}`); await g(`(${D}.drop(), true)`);
    });
    await step("nobody out of the air", async () => {
      const S = `import("./js/features/outwork/street.js")`; await g(`(() => { const p = ctx.foot.pos; window.__cast = null; return 1; })()`); await t.frames(150);
      await t.L(`${S}.then(m => { const p = __lulu3d.ctx.foot.pos; m.CAST.push(() => window.__cast ? [window.__cast] : []); window.__cast = { key: "test", W: { name: "Perel", key: "npcWoman", colors: {} }, x: p.x + 3, z: p.z, h: 0, act() { } }; return 1; })`); await t.frames(120);
      const near = await t.L(`${S}.then(m => m.F.people.some(p => p.key === "test"))`); await g(`(() => { const p = ctx.foot.pos; p.x += 40; return 1; })()`); await t.frames(60); await g(`(() => { const p = ctx.foot.pos; p.x -= 38; return 1; })()`);
      const later = await t.until(`window.__seen || (${S}.then(m => { window.__seen = m.F.people.some(p => p.key === "test"); }), false)`, "she is there when Lulu comes back", 15000); t.check("a woman with a clipboard doesn't appear three steps from her; she's there when she comes back", !near && later);
    });
  },
};
