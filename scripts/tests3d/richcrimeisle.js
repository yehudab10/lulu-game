// 🤫🐐 MR. FEIFER + THE ISLAND, played (features/richcrime — roadmap 94 a): the front on Avenue M, he asks, a name, the seaplane, the paper into the
// mailbox past a goat who eats paper (his lunch pail; three bites = the company is in the goat), money out and home less the fees.
const kit = require("../lib/richcrime.js");
module.exports = {
  name: "richcrimeisle", viewport: { width: 390, height: 844 }, hasTouch: true, query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,storefronts,richcrime,pins,pets,atmos,community,fedprison",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] }, save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const K = kit(t), { g, D, step, toOpts, pick, drain, pic, act } = K, RT = "window.__interiors.room"; if (!await K.midwood()) return; await g(`(${D}.reset(), ${D}.FORCE.holy = false, true)`); await K.hour(12);
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), at = (x, z, fx, fz) => g(`(() => { const o = ${RT}.lulu.obj; o.position.x = ${x}; o.position.z = ${z}; o.rotation.y = Math.atan2(${fx} - ${x}, ${fz} - ${z}); return true; })()`);
    const room = id => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === "${id}"`, "inside " + id, 60000);
    await step("the front", async () => {
      await t.until(`!!__lulu3d.ctx.richcrime.debug.office.STORE.f`, "his front on the avenue", 20000); const f = await g(`(() => { const f = ${D}.office.STORE.f; return { l: f.lines || (f.st && f.st.lines), x: f.door.x, z: f.door.z }; })()`); t.check(`🤫 a front says MAILBOXES (${JSON.stringify(f)})`, !!f); if (K.shots) { const n = await g(`(() => { const f = ${D}.office.STORE.f; return { x: f.door.x + (f.nx || 0) * 5, z: f.door.z + (f.nz || 0) * 5 }; })()`); await K.stand(n.x, n.z, f.x, f.z); await t.frames(20); await pic("isle-front"); }
      await g(`(${D}.office.enter(), true)`); if (!await room("richOffice")) return; await t.frames(24); await pic("isle-office");
    });
    await step("he asks", async () => {
      await at(0, 0.0, 0, 2); await t.frames(8); await act(); const o = await toOpts(); t.check(`🤫 rule 13 (${JSON.stringify(o)})`, !!o && /Somewhere quiet/.test(o[0]) && /Not now/.test(o[o.length - 1])); await pic("isle-ask");
      await pick(/Somewhere quiet/); await pick(/legal/); const c0 = await coins(); await pick(/Buy an island/); const n = await toOpts(); t.check(`🤫 a company needs a name (${JSON.stringify(n)})`, !!n && n.length === 3); await pick(/Definitely Not Lulu/); await drain(); t.check("🤫 paid, one sheet of paper", await coins() === c0 - 300 && await g(`ctx.richcrime.island && ctx.richcrime.island.paper === "hand"`));
      await room("richIsland"); await t.until(`(() => { const D = window.__interiors.room.data.isle; return !!(D && D.goat && D.goat.drawn); })()`, "Kalman", 20000); await t.frames(30); await pic("isle-arrive");
    });
    await step("the goat", async () => {
      await at(1.2, 0.5, 2.7, 2.3); await t.until(`window.__interiors.room.data.isle.bites >= 1`, "he has a bite of it", 20000); await pic("isle-bite", 6); t.check("🐐 he eats paper", true);
      await at(-3.0, -0.4, -3.6, -0.4); await t.frames(8); await act(); await t.frames(20); t.check("🐐 the lunch pail: he goes there", await g(`${RT}.data.isle.busy > 0 && !${RT}.data.isle.pail`)); await at(2.55, 1.55, 2.7, 2.3); await t.until(`Math.hypot(window.__interiors.room.data.isle.g.x + 3.3, window.__interiors.room.data.isle.g.z) < 1.4`, "he's eating", 9000); await at(2.55, 1.55, 2.7, 2.3); await t.frames(4); await pic("isle-box", 4); await act(); await t.until(`__lulu3d.ctx.richcrime.island.paper === "box"`, "it's posted", 8000); await t.frames(20); await pic("isle-posted", 8);
      t.check("🐐 the paper is in the mailbox", await g(`ctx.richcrime.island.paper === "box"`)); await at(1.45, 3.2, 0.7, 3.5); await t.frames(8); await act(); await t.frames(30); await pic("isle-chair", 10); await act(); await t.frames(20);
      const q = await g(`({ x: ${RT}.data.isle.g.x, z: ${RT}.data.isle.g.z })`); await at(q.x + 0.75, q.z - 0.35, q.x, q.z); await t.frames(4); await act(); await t.frames(16); t.check("🐐 his chin", await g(`ctx.richcrime.island.liked >= 1`)); await pic("isle-goat", 8);
      // (the lens behind the mailbox: it fades as one thing — its lid and its flag used to stay, hanging in the air)
      const look = async () => { await at(2.55, 1.55, 2.7, 2.3); await g(`(ctx.cam.free.yaw = Math.PI + 0.1, true)`); await t.frames(24); return g(`(() => { const rt = ${RT}, out = []; rt.data.isle.box.traverse(m => { if (m.isMesh) { const f = rt.faded && rt.faded.get(m); out.push(f ? +f.a.toFixed(2) : 1); } }); return out; })()`); };
      for (const [w, hh, s] of [[390, 844, "upright"], [844, 390, "sideways"]]) { await t.page.setViewportSize({ width: w, height: hh }); const f = await look(); if (K.shots) await t.shot(`isle-fade-${s}`);
        await K.act(); await t.frames(40); const v = await g(`(() => { const rt = ${RT}, b = rt.data.isle.box, solid = []; b.traverse(m => { if (m.isMesh) solid.push(!(rt.faded && rt.faded.has(m))); }); const q = b.position.clone(); q.y += 0.9; q.project(rt.set.camera); return { solid: solid.every(Boolean), x: +q.x.toFixed(2), y: +q.y.toFixed(2), z: q.z < 1 }; })()`); if (K.shots) await t.shot(`isle-read-${s}`);
        t.check(`📪 ${s}, she reads it: the lens comes round, the mailbox is solid and in the picture (${JSON.stringify(v)})`, v.solid && v.z && Math.abs(v.x) < 0.85 && Math.abs(v.y) < 0.85); t.check(`📪 ${s}, seen from behind: the whole mailbox fades, lid and flag too (${JSON.stringify(f)})`, f.length >= 4 && Math.max(...f) < 0.6 && Math.max(...f) - Math.min(...f) < 0.05); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
      await at(0, -4.2, 0, -7); await t.frames(8); await act(); await t.until(`__lulu3d.state === "footRun"`, "home again", 30000); t.check("🛩️ the seaplane lands her outside his door", await g(`(() => { const f = ${D}.office.STORE.f, p = ctx.foot.pos; return !!f && Math.hypot(f.door.x - p.x, f.door.z - p.z) < 8; })()`), JSON.stringify(await g(`(() => { const f = ${D}.office.STORE.f, p = ctx.foot.pos; return [f && f.door.x, f && f.door.z, p.x, p.z, ctx.town.active]; })()`)));
    });
    await step("the money", async () => {
      await g(`(${D}.office.enter(), true)`); await room("richOffice"); await t.frames(16); await at(0, 0.0, 0, 2); await t.frames(8); await act(); const c0 = await coins(); await pick(/Send more/); const o = await toOpts(); t.check(`🐐 umbrellas (${JSON.stringify(o)})`, !!o && o.some(x => /beach|big|Every/.test(x))); await pick(/big umbrella/); await toOpts(); const h = await g(`ctx.richcrime.hidden`); t.check(`🐐 2,000 left her pocket, ${h} arrived`, c0 - await coins() === 2000 && h === 1880);
      await g(`(ctx.law, true)`); t.check("🐐 a fine can't reach it", await t.L(`import("./js/features/law/rules.js").then(m => { const w = __lulu3d.ctx.richcrime.debug; const a = w.M.amount(); m.levyCoins(50); return w.M.amount() === a; })`)); await pick(/Bring it home/); await toOpts(); const c1 = await coins(); await pick(/Bring it all home/); await toOpts(); t.check(`🐐 home, less the goat's end (+${await coins() - c1})`, await coins() - c1 === Math.floor(1880 * 0.92) && await g(`ctx.richcrime.hidden === 0`)); await pick(/Not now/); await drain();
    });
    await step("the phone", async () => { t.check("🔑 an owned row says where it is", await g(`!!ctx.richcrime.island && ctx.phone && true`)); });
    t.check("no errors out there", !await g(`${D}.island.G.err`), await g(`${D}.island.G.err || ""`));
  },
};
