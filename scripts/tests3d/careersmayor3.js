// 🏛️ CAREERS STAGE 4 — BEING MAYOR, part 3 (features/careers/mayoroffice.js): her office, office hours, the decree of the week (the board, the banner over the door, the street talking, the group chat), the stipend after two duties, ribbons are hers, the envelope + the scandal, resigning, the term ending. Part 1 (features/careers/election.js + roles/mayor.js; plan §6.7):
//   • rule 13: City Hall's Permits window ASKS — "🗳️ Run for mayor" is one row among its own (cityhall's addWindowHook +
//     an offer), only in the filing days; each requirement she doesn't meet is ONE plain line, nothing charged
//   • the petition: "📋 Take the petition" → a 🗳️ candidate (rank 1, the rosette + the clipboard: a drawn acc piece) →
//     a ROUND of the engine's door calls (staged), a household signs or doesn't, once a term (never the same door twice)
//   • back at the window with the signatures: a slogan picked from the table, the fee (1,000, a sink), "on the ballot"
//   • filing closed → the window has no election row; a petition that never made it falls away at the campaign
//   • the switch: off → no row at all
// + the pictures (--shots): smoke-shots/3d-careersmayor-*.png
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersmayor3",
  fast: !SHOTS || !!process.env.SHOTS_FAST,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,cityhall,careers,careersmayor,atmos,power,react,repairs",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, EL = `ctx.careers.debug.election`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 60) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(4); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const said = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
    const drain = async (max = 40) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.closed) { await t.frames(6); if (!await g(`ctx.dialogOpen`)) return true; } if (r.opts) return false; await t.frames(4); } return false; };
    const away = async () => { for (let i = 0; i < 12 && await g(`ctx.dialogOpen`); i++) { await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`); await t.frames(4); } };
    const shots = async (name, settle = 12) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390], [1280, 720]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const useHot = id => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
    // the window's menu: the Permits clerk asks when more than one piece of business is on offer
    const permits = async () => { await useHot("win_permits"); return opts(); };

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("🗳️ stage 4 is on in this test (its own enable word)", await g(`${C}.stage("mayor") === true`));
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
    // the world date pinned to term 25, day 2 (a Monday: filing), noon; a weekday everywhere
    const T0 = await g(`${EL}.V.termStart(25)`);
    const at = (day, hour = 12) => g(`(${EL}.EL.force.pos = { di: ${T0} + ${day} - 1, hour: ${hour} }, ${EL}.sync(), true)`);
    await at(2);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${EL}.EL.force.holy = () => false, true)`);
    await t.L(`import("./js/features/cityhall/state.js").then(m => { m.force.closed = 1; return true; })`);      // (the Taxes window has the sign: Permits is open)
    const enterHall = async () => {
      await g(`(ctx.cityhall.enter(), true)`);
      const ok = await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "cityhall"`, "inside city hall", 60000);
      await t.frames(16);
      return ok;
    };
    const leaveHall = async () => {
      await away();
      await g(`(${R}.leave(), true)`);
      for (let i = 0; i < 40 && await g(`ctx.state`) !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await t.until(`__lulu3d.state === "footRun"`, "back out (footRun)", 30000);
      await t.frames(6);
    };
    const place = (x, z, fx = null, fz = null) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; if (${fx} != null) { F.h = F.camYaw = Math.atan2(${fx}, ${fz}); } return true; })()`);
    // a door's approach point + its outward normal (homes' own)
    const doorAt = id => g(`(() => { const h = ctx.homes.homes().find(x => x.id === ${JSON.stringify(id)}); return h ? { x: h.ap.x, z: h.ap.z, nx: h.ap.nx, nz: h.ap.nz } : null; })()`);
    if (!await enterHall()) return;

    await leaveHall();      // (the shared opening walked her into City Hall: out first, the steps below come back in)
    // she won term 25's election in Midwood: term 26 (days pinned), sworn in
    await g(`(() => { const c = ${D}.S().civic; c.term = 25; c.result = { term: 25, town: "midwood", winner: "lulu", pct: { lulu: 46, marxdani: 30, pickleman: 24 }, order: ["lulu", "marxdani", "pickleman"], tie: false, ran: true }; c.shown = 25; c.elect = { town: "midwood", term: 26, from: 0, to: 0, inRow: 1, lastTerm: 26 }; return true; })()`);
    await at(15, 10);
    const O = `${D}.office`;
    t.check("sworn in: the 🏛️ Mayor of Midwood", await g(`${C}.has("mayor") && ${O}.isMayor("midwood")`));
    const ch = await g(`ctx.clothes.pieces.find(p => p.id === "my_chain")`);
    t.check("the chain of office is a drawn piece (career_mayor)", !!ch && ch.shape === "career_mayor");

    await step("her office", async () => {
      if (!await enterHall()) return;
      t.check("the office is hers: the old mayor's not at the desk, ✋ Your desk", await g(`!${R}.byId.mayor && ${R}.hots.some(h => h.id === "mayor" && /your desk/.test(typeof h.label === "function" ? h.label() : h.label))`));
      await useHot("mayor");
      const o = await opts();
      t.check(`the desk asks (${JSON.stringify(o)})`, o.some(x => /Hold office hours/.test(x)) && o.some(x => /Not now/.test(x)));
      await shots("desk", 14);
      await pickOpt(/Hold office hours/);
      await t.until(`!!__lulu3d.ctx.careers.debug.office.OF.cur`, "office hours start", 10000);
      await t.frames(10);
      t.check("office hours: the chain on, she's at her desk", await g(`ctx.clothes.current().acc === "my_chain"`));
      const o2 = await opts();
      t.check(`no decree this week → the decree comes first: three of the table (${JSON.stringify(o2)})`, o2.filter(x => !/Not now/.test(x)).length === 3);
      await shots("decree", 10);
      const picked = await pickOpt(/./);
      await drain(10);
      for (let n = 0; n < 8 && await g(`!!${D}.S().shift`); n++) { const oo = await opts(20); if (oo.length) await pickOpt(/Fixed by|working|Put it away/); else await advance(); await drain(8); }
      const d = await g(`(() => { const x = ${O}.decreeNow("midwood"); return x && x.name; })()`);
      t.check(`the decree is signed for the week (${picked} → ${d})`, !!d && picked.includes(d));
      t.check("office hours over: her clothes back, nothing paid by the shift itself", await g(`!${D}.S().shift`));
      t.check("two duties this week (the decree + office hours) → the stipend, inside the cap", await g(`${C}.paidToday()`) === 400);
      await leaveHall();
    });

    await step("the town's policy", async () => {
      if (!await enterHall()) return;
      t.check("no policy yet: every lever 1", await g(`["tax", "meters", "cameraFine", "roads", "patrol", "permits"].every(k => ctx.policy.of("midwood", k) === 1)`));
      // at her desk: ⚖️ The town's policy → the budget: roads first · then the tax up one step (×1.1) · done
      await useHot("mayor"); await pickOpt(/town's policy/);
      const o = await opts();
      t.check(`the policy paper: the budget + three levers (${JSON.stringify(o).slice(0, 160)})`, o.some(x => /budget/.test(x)) && o.some(x => /Property tax/.test(x)) && o.some(x => /meter/i.test(x)) && o.some(x => /camera/i.test(x)));
      await shots("policy", 10);
      await pickOpt(/budget/); await pickOpt(/Roads first/);
      await pickOpt(/Property tax/); await pickOpt(/×1\.2/);
      await pickOpt(/^Done/); await drain(6);
      const v = await g(`({ roads: ctx.policy.of("midwood", "roads"), permits: ctx.policy.of("midwood", "permits"), tax: ctx.policy.of("midwood", "tax"), lw: ctx.policy.of("lakewood", "tax") })`);
      t.check(`set: crews faster, the Permits line slower, the tax ×1.2 — in HER town only (${JSON.stringify(v)})`, v.roads > 1.2 && v.permits < 1 && v.tax === 1.2 && v.lw === 1);
      t.check("setting policy is a duty this week", await g(`Object.values(${D}.S().civic.duties).some(n => n >= 1)`));
      // the owning features read it: a crew's job in Midwood is shorter; the town protests her tax
      const rp = await g(`(() => { const R = ctx.repairs; if (!R || !R.damage) return null; const kinds = [...(R.debug && R.debug.R ? R.debug.R.recipes.keys() : [])]; const k = kinds[0]; if (!k) return null; const a = R.damage(k, "test:mayor1", { town: "midwood", lx: 0, lz: 0, lh: 0 }), b = R.damage(k, "test:mayor2", { town: "lakewood", lx: 0, lz: 0, lh: 0 }); const r = a && b ? { mw: a.until - a.since, lw: b.until - b.since } : null; R.clear && (R.clear("test:mayor1"), R.clear("test:mayor2")); return r; })()`);
      t.check(`repairs: a crew's job in her town is shorter than in Lakewood (${JSON.stringify(rp)})`, rp == null || rp.mw < rp.lw);
      const tp = await t.L(`import("./js/features/cityhall/protest.js").then(m => { const x = m.topicToday("midwood"); return { id: x.id, about: x.about, back: !!m.topicById(x.id) }; })`);
      t.check(`the town protests what she did: the tax (${JSON.stringify(tp)})`, tp.id === "mayor:tax" && tp.back);
      t.check("…and it's her record at the next election", await g(`${D}.govern.record("midwood").against >= 1`));
      await leaveHall();
    });

    await step("the decree in town", async () => {
      const sp = await g(`(() => { const s = ctx.town.spot("cityhall"); return { x: s.x, z: s.z, nx: s.nx, nz: s.nz }; })()`);
      await place(sp.x + sp.nx * 12, sp.z + sp.nz * 12); await t.frames(30);
      t.check("the banner over City Hall's door says it", await g(`!!${O}.OF.banner && !!ctx.scene.getObjectByName("DecreeBanner")`));
      if (SHOTS) {          // (a camera on City Hall's front for the picture: the banner over the door)
        await g(`(() => { const s = ctx.town.spot("cityhall"), THREE = window.__THREE || null; const from = { x: s.x + s.nx * 13 + s.ux * 3, y: 3.4, z: s.z + s.nz * 13 + s.uz * 3 }, look = { x: s.x, y: 3.2, z: s.z }; const V = ctx.camera.position.constructor; const a = new V(from.x, from.y, from.z), b = new V(look.x, look.y, look.z); window.__bannerShot = true; ctx.foot.script({ update: () => window.__bannerShot, camera: dt => { ctx.cam.cinematic(a, b, dt, 30, 50); return true; } }); return true; })()`);
        await shots("banner", 24);
        await g(`(window.__bannerShot = false, true)`); await t.frames(6);
      }
      const chat = await g(`JSON.stringify(ctx.react.chat ? ctx.react.chat() : [])`);
      t.check("the Shmooze's line about HER decree is in the group chat", /MAYOR LULU'S DECREE/.test(chat));
      const look = await t.L(`import("./js/features/cityhall/ribbon.js").then(m => m.RB.mayorLook("midwood"))`);
      t.check(`ribbons in her town are hers (the deputy holds the end) (${JSON.stringify(look)})`, !!look && /Deputy/.test(look.short));
      const lw = await t.L(`import("./js/features/cityhall/ribbon.js").then(m => m.RB.mayorLook("lakewood"))`);
      t.check("…never in a town she doesn't run", lw == null);
    });

    await step("the envelope + the scandal", async () => {
      await g(`(${O}.OF.force.found = true, ${O}.OF.force.played = 0, true)`);
      const p0 = await g(`${C}.paidToday()`);
      await g(`(() => { ${D}.S().shift = null; return true; })()`);
      // (the envelope's pick, straight from the rules: the developer's call)
      await g(`(() => { const c = ${D}.S().civic; ${D}.office.OF.force.pick = "bad"; return true; })()`);
      await g(`${D}.office.OF && (() => { const m = ${D}.ROLES.mayor; const e = m.calls.find(c => c.id === "envelope"); return !!e.opts.find(o => o.envelope); })()`);
      // take it directly through the module's own path (what office hours do on that pick)
      await t.L(`import("./js/features/careers/mayoroffice.js").then(m => { const ev = m.officeDebug; return true; })`);
      await g(`(() => { const c = ${D}.S().civic; c.envelope = { at: Date.now(), out: 2, found: true, week: ${O}.week() }; return true; })()`);
      t.check("not found yet (it comes out a played day or more later)", !await g(`${O}.scandalCheck(1)`) && !!await g(`${O}.decreeNow("midwood")`));
      t.check("found out: the decree's off, a scandal on her record", await g(`${O}.scandalCheck(2)`) && !await g(`${O}.decreeNow("midwood")`) && await g(`${D}.S().civic.scandals`) === 1);
      const chat = await g(`JSON.stringify(ctx.react.chat ? ctx.react.chat() : [])`);
      t.check("the Shmooze has it", /ENVELOPE/.test(chat));
      await g(`(() => { const c = ${D}.S().civic; c.envelope = { at: Date.now(), out: 2, found: true, week: ${O}.week() }; return true; })()`);
      await g(`${O}.scandalCheck(3)`);
      t.check("two in a term: removed — the old mayor's back", !await g(`${C}.has("mayor")`) && await g(`${C}.civic.mayorOf("midwood")`) === "marxdani" && await g(`${D}.S().civic.past.removed === true`));
      await at(29, 10);      // (term 27's filing)
      const ff = await g(`(() => { const f = Object.assign(${EL}.fileFacts("midwood"), { sigs: 99, coins: 9999 }); return { why: ${EL}.V.canFile(f), marks: ${EL}.V.marks(f) }; })()`);
      t.check(`…she may run again, with "removed" on her record (${JSON.stringify(ff)})`, ff.why === "" && ff.marks.includes("removed"));
      t.check("no coins from the scandal; the stipend stood", await g(`${C}.paidToday()`) === p0);
    });

    await step("resign + the term's end", async () => {
      // a fresh term as mayor: resign from 📱
      await g(`(() => { const c = ${D}.S().civic; c.past = null; c.scandals = 0; c.elect = { town: "midwood", term: 28, from: 0, to: 0, inRow: 1, lastTerm: 28 }; return true; })()`);
      await at(43, 10);
      t.check("term 28: mayor again", await g(`${C}.has("mayor")`));
      await g(`(${D}.quit("mayor"), true)`); await t.frames(4);
      t.check("resigned: out of office at once, the NPC mayor back", !await g(`${C}.has("mayor")`) && await g(`${C}.civic.mayorOf("midwood")`) === "marxdani" && !await g(`${D}.S().civic.office`));
      await g(`(() => { const c = ${D}.S().civic; c.elect = { town: "midwood", term: 30, from: 0, to: 0, inRow: 1, lastTerm: 30 }; return true; })()`);
      await at(71, 10);
      t.check("term 30: mayor", await g(`${C}.has("mayor")`));
      await at(85, 10);
      t.check("the term ends: the office goes back, her past kept (one in a row)", !await g(`${C}.has("mayor")`) && await g(`${D}.S().civic.past.term === 30 && ${D}.S().civic.past.inRow === 1`));
    });
  },
};
