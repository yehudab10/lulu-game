// 🎓 BROOKLYN KOLLEGE AS A REAL SCHOOL (roadmap 69; features/careers/kollege/): careers takes the Registrar's door
// (storefronts' claim) → the Kollege's own hall; she ENROLS at the counter (tuition = a sink), a class starts when she
// takes her seat: the professor reads three slides off the screen, then the one thing she does (hands up · the
// chalkboard · the front table with a classmate · DO / DON'T paddles), the grade. Two classes a real day; four = the
// technician certificate. Classes never pay.
// + the pictures (--shots): smoke-shots/3d-careerskollege-*.png, upright and sideways.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careerskollege",
  fast: !SHOTS,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,shops",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, KO = `ctx.careers.kollege`, KD = `ctx.careers.kollege.debug`, KL = `ctx.careers.kollege.debug.KL`, KLP = `__lulu3d.ctx.careers.kollege.debug.KL`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 90) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(5); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const pickText = async txt => { const o = await opts(); const k = o.findIndex(x => x.includes(txt)); if (k < 0) { t.check(`an option with "${txt}"`, false, JSON.stringify(o)); return; } await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")][${k}]; b.click(); b.click(); return true; })()`); await t.frames(6); };
    const shots = async (name, settle = 14) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const useHot = async id => { await g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); return true; })()`); await t.frames(12); return g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.use(h); return true; })()`); };
    const up1 = async name => { if (SHOTS) await t.shot(`${name}-390x844`); };
    const wide1 = async name => { if (SHOTS) await t.shot(`${name}-844x390`); };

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
    let T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);

    const DAY = 86400000;
    // (read as it is: fast-forwarding a line that's already out would close it)
    const dlgText = async () => { await t.frames(SHOTS ? 90 : 40); return t.L(`(document.querySelector("#dialog") || {}).textContent || ""`); };
    // close exactly ONE line
    const next = async () => { await t.L(`import("./js/core/dialog.js").then(m => { if (m.isOpen() && !m.isChoiceOpen()) m.closeDialog(); return true; })`); await t.frames(4); };
    const closeAll = async () => { for (let i = 0; i < 30 && await g(`ctx.dialogOpen`); i++) { if (await hasOpts()) await pickOpt(/Not now/); else await advance(); await t.frames(4); } };
    const beat = (b, ms = 60000) => t.until(`${KLP}.beat === ${JSON.stringify(b)}`, `the class reaches "${b}"`, ms);
    const held = (b, ms = 60000) => t.until(`${KLP}.beat === ${JSON.stringify(b)} && __lulu3d.ctx.dialogOpen`, `"${b}", a line up`, ms);
    const toBeat = async (b, max = 60) => { for (let i = 0; i < max && await g(`${KL}.beat`) !== b; i++) { const r = await advance(); if (r.opts) break; await t.frames(6); } };
    const right = (id, k) => g(`ctx.careers.kollege.debug.CLASSES[${JSON.stringify(id)}].rounds[${k}].opts.find(o => o[1])[0]`);
    const wrong = (id, k) => g(`ctx.careers.kollege.debug.CLASSES[${JSON.stringify(id)}].rounds[${k}].opts.find(o => !o[1])[0]`);
    const RP = `__interiors.room`;
    const inHall = () => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "kollege"`, "in the Kollege's hall", 60000);

    await step("the door", async () => {
      t.check("🎓 the Kollege's switch is on in this test", await g(`${KO}.on === true`));
      await g(`(${KD}.claim(), true)`);
      const F = await g(`(() => { const f = ctx.storefronts.fronts().find(x => x.landmark === "college"); return f ? { id: f.id, state: f.state } : null; })()`);
      t.check(`careers took the Registrar's door (storefronts' own claim: ${JSON.stringify(F)})`, F && F.state === "claimed");
      // (the owner, 2026-12-15: "walking into Brooklyn Kollege doesn't work by foot — the only way in is pressing the button":
      //  a CLAIMED front had no walk-in; now the claim names its room, so pushing into the doorway goes in like a shop's)
      // (ci/polish4: the way in is the library's own front doors at the head of the walk — "collegeDoor"; the gate on the
      //  avenue keeps a ✋ for whoever presses, but walking through the gate is just walking onto the lawn)
      const D = await g(`(() => { const sp = ctx.town.spot("collegeDoor"); return sp && sp.nx != null ? { x: sp.x, z: sp.z, nx: sp.nx, nz: sp.nz } : null; })()`);
      t.check(`the Kollege's front has a door (${JSON.stringify(D)})`, !!D);
      const G = await g(`(() => { const sp = ctx.town.spot("college"); return sp ? { x: sp.x, z: sp.z, nx: sp.nx, nz: sp.nz } : null; })()`);
      t.check(`…at the library, at the head of the walk — not at the gate (${G && D ? Math.hypot(G.x - D.x, G.z - D.z).toFixed(1) : "?"} m in)`, !!G && Math.hypot(G.x - D.x, G.z - D.z) > 20);
      await g(`(() => { const F = ctx.foot.debug.F, a = ${JSON.stringify(G)}; F.peds.length = 0; F.phase = "walk"; F.pos.set(a.x + a.nx * 0.6, 0.05, a.z + a.nz * 0.6); F.vel.set(0, 0, 0); return true; })()`);
      await t.frames(20);
      const atGate = await g(`(() => { const f = ctx.storefronts.debug.nearFront(), sp = ctx.foot.spots().find(s => s.short === "SHOP" && typeof s.label === "function" && /KOLLEGE/i.test(s.label() || "")); return { f: f && f.landmark, gate: ctx.storefronts.debug.F.nearGate, label: sp && sp.label(), walkIn: !!(sp && sp.walkIn) }; })()`);
      t.check(`at the gate: the ✋ still offers the Kollege, and walking on doesn't cut her in (${JSON.stringify(atGate)})`, atGate.f === "college" && atGate.gate === true && /KOLLEGE/i.test(atGate.label || "") && !atGate.walkIn);
      await g(`(() => { const F = ctx.foot.debug.F, a = ${JSON.stringify(D)}; F.peds.length = 0; F.phase = "walk"; F.pos.set(a.x + a.nx * 0.6, 0.05, a.z + a.nz * 0.6); F.vel.set(0, 0, 0);
        F.lulu.obj.rotation.y = Math.atan2(-a.nx, -a.nz); F.camFree = true; ctx.cam.free.yaw = Math.atan2(-a.nx, -a.nz); return true; })()`);
      await t.frames(30);
      await t.until(`!!(__lulu3d.ctx.interiors.kollege && __lulu3d.ctx.interiors.kollege.ready())`, "the hall is ready before she reaches the door", 60000);
      // Yom Tov: shut like the rest of the avenue (it was the one door of 166 that opened): walking at it and ✋ both stay outside
      await g(`(window.__sea = ctx.seasons, ctx.seasons = { ids: ["pesach"], today: () => null, is: id => id === "pesach", day: () => ({ key: "test", heb: { m: "Nisan", d: 15, y: 5787 }, wd: 4, ids: ["pesach"], main: "pesach", yomtov: true, shabbos: false }) }, window.__at = ctx.foot.debug.F.pos.clone(), true)`);
      await t.stick(0, -1); await t.frames(50); await t.stick(0, 0);
      const holy = await g(`(() => { const sp = ctx.foot.spots().find(s => typeof s.label === "function" && /KOLLEGE/i.test(s.label() || "")); return { label: sp && sp.label(), ret: ${KD}.enterNow(), st: ctx.state }; })()`); await t.frames(6);
      t.check(`on Yom Tov the Kollege is shut (${JSON.stringify(holy)})`, /closed/i.test(holy.label || "") && holy.st === "footRun" && await g(`ctx.state`) === "footRun");
      await g(`(ctx.seasons = window.__sea, ctx.foot.debug.F.pos.copy(window.__at), true)`); await t.frames(10);
      await t.stick(0, -1);
      let went = false;
      for (let k = 0; k < 90 && !went; k++) { await t.frames(2); went = await g(`__lulu3d.state === "interior"`); }
      await t.stick(0, 0);
      t.check("🚶‍♀️ walking into the Kollege's doorway goes in (no ✋ needed)", went);
      if (!went) await g(`(${KD}.enterNow(), true)`);
      if (!await inHall()) return;
      await t.frames(SHOTS ? 60 : 10);
      { const far = await require("../lib/reach.js")(t); t.check("she can walk to every ✋ in it, and it is offered there", far.length === 0, far.join(" · ")); }
      const P = await g(`(() => { const rt = ${R}; return { people: rt.people.map(p => p.id).join(), hots: rt.hots.map(h => h.id).join(), seated: rt.people.filter(p => /^mate/.test(p.id) && p.pose && p.pose.sit).length, screen: rt.data.screen.mesh.visible }; })()`);
      t.check(`its own hall: the Registrar at her counter, seven classmates seated, a seat for her, the screen rolled up — ${JSON.stringify(P)}`, /registrar/.test(P.people) && P.seated === 7 && /registrar/.test(P.hots) && /seat/.test(P.hots) && !P.screen);
      t.check("…and Midwood is still there around it (a room the town hosts: walking in doesn't send her back to the highway)", await g(`ctx.town.active && ctx.town.id === "midwood"`));
      await shots("hall", 30);
    });

    await step("enrol", async () => {
      await useHot("registrar");
      let o = await opts();
      t.check(`rule 13: the Registrar ASKS — enrolling is a row among her own, her 4:07 joke kept (${JSON.stringify(o)})`, /Enroll in a program/.test(o[0] || "") && o.some(x => /what time/.test(x)) && o.some(x => /Not now/.test(x)));
      await shots("registrar", 30);
      await pickOpt(/what time/); await t.frames(8);
      t.check(`…"4:07" (${(await dlgText()).slice(0, 60)})`, /4:07/.test(await dlgText()));
      await next();
      const c0 = await coins();
      await pickOpt(/Enroll in a program/);
      o = await opts();
      t.check(`the catalogue: ${JSON.stringify(o)}`, o.some(x => /Behavior Technician Certificate · 120/.test(x)));
      await pickOpt(/Behavior Technician Certificate/);
      await pickOpt(/Enroll · 120/); await t.frames(8);
      t.check(`tuition is a SINK: −120 (${c0} → ${await coins()}), enrolled, the first class named (${(await dlgText()).slice(0, 70)})`, await coins() === c0 - 120 && await g(`${KO}.enrolled("abaCert")`) && /Intro to Acronyms/.test(await dlgText()));
      await closeAll();
      t.check("her seat's ✋ names the class", /Take your seat \(Intro to Acronyms\)/.test(await g(`(() => { const h = ${R}.hots.find(h => h.id === "seat"); return typeof h.label === "function" ? h.label() : h.label; })()`)));
    });

    // one class, driven beat by beat; ans = "right" | "wrong" per round; pics(name) at the held moments
    const klass = async (id, ans, first) => {
      const c0 = await coins();
      await g(`(${KL}.force.slow = ${SHOTS ? 2.5 : 1}, ${KL}.force.fast = ${SHOTS ? "false" : "false"}, true)`);
      await useHot("seat");
      if (!await held("open")) return null;
      if (first) {
        const S0 = await g(`(() => { const rt = ${R}, me = rt.lulu.obj.position; return { seat: [+me.x.toFixed(1), +me.z.toFixed(1)], sit: !!(rt.luluPose && rt.luluPose.sit), prof: !!rt.byId.prof, lock: rt.lock, screen: +rt.data.screenK.toFixed(2), slide: rt.data.slide && rt.data.slide.title }; })()`);
        t.check(`she is IN HER SEAT, the professor came in, the screen is down on the cover slide — ${JSON.stringify(S0)}`, S0.sit && S0.prof && S0.lock && Math.abs(S0.seat[0] + 1.5) < 0.2 && S0.slide === "Intro to Acronyms");
        await t.frames(SHOTS ? 40 : 4);
        await shots("class-open", 30);
      }
      await next(); await held("slide1");
      if (first) { t.check(`the slide is on the screen and he SAYS his own line about it, in sentences (${(await dlgText()).slice(0, 70)})`, /Slide one\. It says welcome/.test(await dlgText()) && await g(`${R}.data.slide.title`) === "WELCOME TO ABA"); await t.frames(SHOTS ? 30 : 2); await shots("class-slide", 30); }
      await next(); await held("slide2");
      if (first) { await t.frames(SHOTS ? 30 : 2); await shots("class-her", 30); }
      await next(); await held("slide3"); await next(); await held("do");
      await next();
      const C = await g(`ctx.careers.kollege.debug.CLASSES[${JSON.stringify(id)}].kind`);
      for (let k = 0; k < 3; k++) {
        const o = await opts(120);
        if (k === 0) t.check(`${id}: her part (${C}) — picks, round 1 (${JSON.stringify(o).slice(0, 110)})`, o.length >= 2);
        if (k === 0 && C === "hand") { await t.frames(6); const H = await g(`${R}.people.filter(p => p.pose && p.pose.wave).length`); t.check(`hands are UP round the room (${H})`, H >= 2); await t.frames(SHOTS ? 30 : 2); await shots("class-hands", 30); }
        if (k === 1 && C === "board") { const B = await g(`(() => { const rt = ${R}, me = rt.lulu.obj.position; return { at: [+me.x.toFixed(1), +me.z.toFixed(1)], dots: rt.data.graph.dots.length, screen: +rt.data.screenK.toFixed(2) }; })()`); t.check(`she is AT THE CHALKBOARD, her first dot on it, the screen rolled away — ${JSON.stringify(B)}`, B.at[1] > 4.8 && B.dots === 1 && B.screen < 0.2 && Math.abs(B.at[0] - (-0.4)) < 0.5); await t.frames(SHOTS ? 30 : 2); await shots("class-board", 30); }
        if (k === 0 && C === "practice") { await t.until(`${RP}.byId.mate0.p.obj.position.z > 4.85`, "Mendy at the table", 20000); const M = await g(`(() => { const rt = ${R}, m = rt.byId.mate0.p.obj.position, me = rt.lulu.obj.position; return { mendy: [+m.x.toFixed(1), +m.z.toFixed(1)], her: [+me.x.toFixed(1), +me.z.toFixed(1)] }; })()`); t.check(`she and Mendy are at the front table, the toy bin between them — ${JSON.stringify(M)}`, M.her[1] > 3 && M.mendy[1] > 4.5); await t.frames(SHOTS ? 30 : 2); await shots("class-table", 30); }
        await pickText(ans[k] === "right" ? await right(id, k) : await wrong(id, k));
        if (k === 0 && C === "practice") { await t.until(`${KLP}.stats.bubbles > 0`, "bubbles", 20000); await t.frames(SHOTS ? 45 : 4); t.check("BUBBLES, right after: they rise over the table, Mendy cheers", await g(`(${R}.data.bubbles || []).length > 0 && !!${R}.byId.mate0.pose.cheer`)); if (SHOTS) { await t.shot("class-bubbles-390x844"); await t.until(`__lulu3d.ctx.dialogOpen`, "Mendy's line", 20000); await t.frames(20); await shots("class-mendy", 20); } }
        if (k === 0 && C === "paddle") { await t.until(`${KLP}.stats.paddles > 0 && __lulu3d.ctx.dialogOpen`, "paddles up", 30000); const U = await g(`${R}.people.filter(p => p.pose && p.pose.wave).length`); t.check(`DO / DON'T paddles go up round the room, hers too (${U})`, U === 7 && await g(`!!(${R}.luluPose && ${R}.luluPose.wave)`)); await t.frames(SHOTS ? 20 : 2); await shots("class-paddles", 30); }
        if (k === 0 && C === "hand") { await t.until(`__lulu3d.ctx.dialogOpen && /LULU/.test((document.querySelector("#dialog") || {}).textContent || "")`, "her answer", 20000); t.check("he picked HER: her hand is up as she answers", await g(`!!(${R}.luluPose && ${R}.luluPose.wave)`)); await t.frames(SHOTS ? 20 : 2); await shots("class-answer", 30); }
      }
      await toBeat("grade"); await held("grade");
      if (first) { await t.frames(SHOTS ? 30 : 2); await shots("class-grade", 30); }
      for (let i = 0; i < 60 && await g(`${KL}.on`); i++) { await advance(); await t.frames(6); }
      await t.frames(20);
      const E = await g(`({ last: ${KL}.last, lock: ${R}.lock, sit: !!(${R}.luluPose), done: Object.keys(${KD}.school().done).join(), n: ${KD}.school().n })`);
      t.check(`${id}: ${ans.join(", ")} → ${JSON.stringify(E.last)}; she's up from her seat, free to walk; a class never pays (${(await coins()) - c0})`, E.last && E.last.cls === id && !E.lock && !E.sit && (await coins()) === c0);
      await closeAll();
      return E;
    };

    await step("two classes a day", async () => {
      const a = await klass("acro", ["right", "right", "right"], true);
      if (!a) return;
      t.check(`Intro to Acronyms: an A, on her transcript (${a.done})`, a.last.grade === "A" && a.done === "acro" && a.n === 1);
      const b = await klass("graph", ["wrong", "right", "right"], false);
      if (!b) return;
      t.check(`Graphing: one dot off → a B, still a pass (${b.done})`, b.last.grade === "B" && b.done === "acro,graph" && b.n === 2);
      t.check("a third the same day: her seat's ✋ is just a seat; the class waits for tomorrow", await g(`${KO}.classNow()`) === null && /Sit in the lecture room/.test(await g(`${R}.hots.find(h => h.id === "seat").label()`)));
    });

    await step("the next day: graduated", async () => {
      await g(`(${D}.K.clock = ${T0} + ${DAY}, true)`);
      const c = await klass("reinf", ["right", "right", "right"], false);
      if (!c) return;
      const e = await klass("ethics", ["right", "right", "right"], false);
      if (!e) return;
      t.check(`four classes in two real days → the certificate (${JSON.stringify(await g(`Object.keys(${KD}.school().certs)`))}), nothing left to sit`, await g(`${KO}.has("abaCert")`) && await g(`${KO}.timetable().length`) === 0);
      await useHot("registrar");
      const o = await opts();
      t.check(`with the certificate the Registrar has ONE more thing to enrol her in: the master's (${JSON.stringify(o)}; ${JSON.stringify(await g(`${KO}.offered ? ${KO}.offered() : null`))})`, o.some(x => /Enroll/.test(x)) && o.some(x => /what time/.test(x)));
      await pickOpt(/Not now/); await closeAll();
    });

    await step("graduation on the quad", async () => {
      const GR = `ctx.careers.kollege.debug.grad.GR`, GRP = `__lulu3d.ctx.careers.kollege.debug.grad.GR`;
      t.check("a ceremony is owed (saved: she can walk out whenever she likes)", await g(`${KD}.school().walk`) === "abaCert" && !await g(`ctx.decor.owns("art", "diploma")`));
      // (an old warrant on file is no chase: nobody is after her, and it doesn't cost her the ceremony)
      if (await g(`!!(ctx.law && ctx.law.addWarrant)`)) {
        const W = await g(`(() => { const D = ctx.careers.kollege.debug.grad.due, b = !!D(); ctx.law.addWarrant("SPEEDING"); return { b, a: !!D(), wanted: ctx.law.wanted, hunted: ctx.law.hunted }; })()`);
        t.check("an old warrant on file: wanted 1, but nobody after her, and the ceremony is owed as before", W.a === W.b && W.wanted === 1 && W.hunted === false, JSON.stringify(W));
        await t.L(`import("./js/features/law/rules.js").then(m => (m.clearWanted(), true))`);
      }
      await g(`(${GR}.force.slow = ${SHOTS ? 4 : 1}, true)`);
      await useHot("door");
      await t.until(`__lulu3d.state === "footRun"`, "out on the quad", 60000);
      t.check("she walks out of the hall onto the QUAD: still in Midwood, on the library's steps (the town hosts the Kollege's hall)", await g(`(() => { const q = ${GR}.quad, me = ctx.foot.obj.position; return ctx.town.active && ctx.town.id === "midwood" && Math.hypot(me.x - q.x, me.z - q.z) < 12; })()`));
      if (!await t.until(`${GRP}.beat === "read" && __lulu3d.ctx.dialogOpen`, "the Registrar reads her name", 40000)) { console.log("    ceremony: " + JSON.stringify(await g(`({ err: ${GR}.err || null, beat: ${GR}.beat, run: !!${GR}.run, due: !!ctx.careers.kollege.debug.grad.due(), state: ctx.state, walk: ${KD}.school().walk, dlg: ctx.dialogOpen, foot: !!(ctx.foot && ctx.foot.active), town: [ctx.town.active, ctx.town.id], quad: ${GR}.quad, me: ctx.foot.obj ? ctx.foot.obj.position.toArray().map(v => +v.toFixed(1)) : null, wanted: ctx.law && ctx.law.wanted, chasing: !!(ctx.law && ctx.law.chasing), on: ctx.careers.kollege.on })`))); return; }
      const Q = await g(`(() => { const R = ${GR}.run, me = ctx.foot.obj.position; return { people: R.people.length, caps: R.caps.length, mine: !!R.mine.parent, at: +Math.hypot(me.x - R.her.x, me.z - R.her.z).toFixed(2), script: ctx.foot.debug.F.phase }; })()`);
      await t.frames(40);
      { const Fc = await g(`(() => { const R = ${GR}.run, o = ctx.foot.obj; const want = R.herYaw; let d = want - o.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return +Math.abs(d).toFixed(2); })()`); t.check(`she stands three-quarters to the lens, turned to the Registrar (off by ${Fc} rad)`, Fc < 0.3); }
      t.check(`on the quad: the Registrar with the diploma, four classmates in caps, her own cap on, she's on her mark — ${JSON.stringify(Q)}`, Q.people === 5 && Q.caps === 4 && Q.mine && Q.at < 0.3 && Q.script === "script");
      await t.frames(SHOTS ? 40 : 4);
      await shots("grad", 30);
      await next();
      await t.until(`${GRP}.beat === "caps"`, "the caps go up", 30000);
      // (the caps are in the air for a moment: wait for the top of the throw, not a fixed number of frames)
      // (each cap leaves after its own small delay: wait for all five to be off the heads, then for one at the top)
      await t.until(`(${GRP}.run.fly || []).length === 5 && ${GRP}.run.fly.every(f => f.t > 0.05) && ${GRP}.run.fly.some(f => f.c.position.y > 2.4)`, "five caps off, one above their heads", 8000);
      if (SHOTS) await t.frames(6);
      const Fl = await g(`${GR}.run.fly.map(f => +f.c.position.y.toFixed(1))`);
      t.check(`HATS: five caps in the air (${JSON.stringify(Fl)}), the diploma in her hand`, Fl.length === 5 && Fl.some(y => y > 2.4) && await g(`(() => { const d = ${GR}.run.dip; let o = d; while (o && o !== ctx.foot.obj) o = o.parent; return !!o; })()`));
      if (SHOTS) { await t.shot("grad-caps-390x844"); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3); await t.shot("grad-caps-844x390"); await t.page.setViewportSize({ width: 390, height: 844 }); }
      await t.until(`${GRP}.beat === "done" && __lulu3d.ctx.dialogOpen`, "the Registrar's last word", 30000);
      await next();
      await t.until(`!${GRP}.run`, "the quad is the quad again", 20000);
      t.check("the diploma is HERS (decor's earned wall art), nothing more owed, she walks free; it cost and paid nothing", await g(`ctx.decor.owns("art", "diploma") && ${KD}.school().walk === "" && ${GR}.done === 1 && ctx.foot.debug.F.phase !== "script"`));
      t.check("…and it was never for sale: the catalogue only lists it once it's earned", await g(`ctx.decor.slots.find(s => s.id === "art").opts.find(o => o.id === "diploma").earned === true`));
    });
  },
};
