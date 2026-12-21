// 🔦 features/secrets — THE TWO NEW ENDS (the coordinator 2026-12-20):
//   OFFICE  the loan-shark trail ends in Shtark Holdings' office (ci/corporate's ctx.corp.addFind): the ✋ is there while the
//           trail is at that step; whoever is in (the night cleaner) decides it — found → the big find, seen → warned
//   LAB     the 4th trail ("who's selling next year's phone") ends at Kumquat Park's lab back door (ctx.campus.lab.spot only):
//           the set stands by the door at night, the big find, the framed badge once
//   PICS    the lab's back door (–shots), cropped by the test camera to the set
module.exports = {
  name: "secrets5",
  viewport: { width: 844, height: 390 },
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,careers,atmos,corporate,storefronts,pins,react,campus,useit,decor,memory,secrets&secrets=1",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game, D = `ctx.secrets.debug`, CD = `ctx.corp.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active`, "into Midwood", 8000)) return;
    }
    if (await g(`L3.state`) !== "footRun") await g(`(ctx.foot.start("droveOff"), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
    await g(`(ctx.law.hold(9999), ${D}.reset(), ${D}.SC.force.holy = false, ${D}.SC.force.day = "2026-12-24", true)`);

    await step("office", async () => {
      await g(`(() => { ${D}.startTrail("shark", "midwood:1:1", "2026-12-20"); ${D}.S.trails.shark.step = 3; return true; })()`);
      await g(`(${CD}.ST.force.hour = 22, true)`);
      await g(`ctx.corp.enter("shtark", null)`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "inside Shtark Holdings", 60000)) return;
      await t.frames(10);
      const h = await g(`(() => { const h = __interiors.room.hots.find(q => q.id === "find_secrets_shark_3"); return h ? { on: !!h.enabled(), label: h.label } : null; })()`);
      t.check(`the boss's drawer is there for her (${h && h.label})`, !!h && h.on, JSON.stringify(h));
      if (!h) return;
      await g(`(${D}.SC.force.big = "raid", Promise.resolve(__interiors.room.hots.find(q => q.id === "find_secrets_shark_3").action(__interiors.room)).catch(() => {}), true)`);
      await t.until(`(() => { const T = __lulu3d.ctx.secrets.trails().shark; return T.done || T.warned; })()`, "found or seen", 20000);
      const T = await g(`ctx.secrets.trails().shark`);
      t.check(`the office decides: ${T.done ? "found → the big find (the raid of the year)" : "seen by the cleaner → warned"}`, T.done || T.warned, JSON.stringify(T));
      t.check("no drawer once the trail's moved on", await g(`(() => { const h = __interiors.room.hots.find(q => q.id === "find_secrets_shark_3"); return !h.enabled(); })()`));
      await g(`(${CD}.ST.force.hour = 11, __interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back out", 60000);
    });

    await step("lab", async () => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
      const S0 = 16000 + 2745;
      await g(`(ctx.atmos.debug.time("night"), ctx.atmos.debug.freeze(true), ctx.law.hold(99999), true)`);
      await g(`(() => { const s = ${S0} - 30, p = ctx.world.road.point(s, 20, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 20; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild(s); return true; })()`);
      if (!await t.until(`__lulu3d.ctx.campus.debug.C.spots.some(s => s.obj)`, "the park", 60000)) return;
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
      await g(`(() => { ${D}.startTrail("leak", "midwood:2:2", "2026-12-20"); const T = ${D}.S.trails.leak; T.step = 3; T.day = "2026-12-20"; ${D}.PL.force.night = true; return true; })()`);
      await g(`(() => { const f = ctx.campus.lab.spot(), F = ctx.foot.debug.F; F.pos.set(f.x + 6, 0, f.z + 6); F.lulu.obj.position.copy(F.pos); return true; })()`);
      if (!await t.until(`!!__lulu3d.ctx.secrets.debug.PL.cur && __lulu3d.ctx.secrets.debug.PL.cur.p.what === "lab"`, "the boxes by the lab's back door", 30000)) return;
      await t.frames(30);
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__scWrap) { const o = r.render.bind(r); window.__scWrap = true; r.render = (s, c) => { const V = window.__scAt; if (V && c === __lulu3d.ctx.camera) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } o(s, c); }; } const p = __lulu3d.ctx.secrets.debug.PL.cur.p; window.__scAt = [p.x + p.nx * 3.2 + p.ux * 1.2, 1.8, p.z + p.nz * 3.2 + p.uz * 1.2, p.x, 0.6, p.z]; return true; })()`);
      await t.frames(10); await t.shot("secrets-lab-door"); await t.L(`(window.__scAt = null, true)`);
      await g(`(${D}.SC.force.big = "front", ${D}.found("leak", 3), true)`);
      await t.until(`__lulu3d.ctx.secrets.trails().leak.done === true`, "the big find: the front page", 20000);
      t.check("the leak trail ends: the front page + the framed badge", await g(`ctx.secrets.tips().some(x => x.big && x.trail === "leak") && ctx.secrets.debug.S.prizes.secrets_badge === true`));
    });
  },
};
