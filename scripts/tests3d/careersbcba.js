// 🎓 THE PATH TO BCBA (roadmap 69; kollege/data.js › abaMs, roles/bcba.js, bcbawork.js): the master's (six evening
// classes, ONE a real day, 400 — for someone with the certificate) + fieldwork (twelve sessions as a technician) + the big
// exam (250) → a BCBA. A shift is one CASE DAY: page one of the plan on the drawn clipboard, the very small chair, the
// parent meeting, the insurance phone tree. Walked into through the Kollege's real door; the town stays around it.
// + the pictures (--shots): smoke-shots/3d-careersbcba-*.png, upright and sideways.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersbcba",
  fast: !SHOTS,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,shops&careers=1",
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
      await g(`(() => { const sp = ctx.town.spot("college"); const Fo = ctx.foot.debug.F; Fo.pos.set(sp.x, 0.05, sp.z); Fo.phase = "walk"; return true; })()`);
      await t.frames(6);
      await g(`(${KD}.enterNow(), true)`);
      if (!await inHall()) return;
      await t.frames(SHOTS ? 60 : 10);
      const P = await g(`(() => { const rt = ${R}; return { people: rt.people.map(p => p.id).join(), hots: rt.hots.map(h => h.id).join(), seated: rt.people.filter(p => /^mate/.test(p.id) && p.pose && p.pose.sit).length, screen: rt.data.screen.mesh.visible }; })()`);
      t.check(`its own hall: the Registrar at her counter, seven classmates seated, a seat for her, the screen rolled up — ${JSON.stringify(P)}`, /registrar/.test(P.people) && P.seated === 7 && /registrar/.test(P.hots) && /seat/.test(P.hots) && !P.screen);
      await shots("hall", 30);
    });

    const SE = `ctx.careers.debug.session.SE`, SEP = `__lulu3d.ctx.careers.debug.session.SE`;
    const held2 = (b, ms = 60000) => t.until(`${SEP}.beat === ${JSON.stringify(b)} && __lulu3d.ctx.dialogOpen`, `the session reaches "${b}"`, ms);
    const optOf = (id, key, q) => g(`ctx.careers.debug.ROLES.bt.calls.find(c => c.id === ${JSON.stringify(id)})[${JSON.stringify(key)}].find(o => o.q === ${JSON.stringify(q)}).t`);

    const BW = `ctx.careers.debug.bcba.BW`, BWP = `__lulu3d.ctx.careers.debug.bcba.BW`, RB = `ctx.careers.debug.ROLES.bcba`;
    // click the visible option that has quality q in the BCBA's data (whatever the dice dealt)
    const pickQ = async q => {
      const o = await opts(160);
      const want = await g(`(() => { const r = ${RB}, all = [].concat(...r.calls.map(c => c.plan), ...r.chair.map(c => c.opts), ...r.parent.map(c => c.opts), ...r.phone.map(c => c.opts)); const vis = ${JSON.stringify(o)}; const hit = all.find(x => x.q === ${JSON.stringify(q)} && vis.some(v => v.includes(x.t.replace(/^\\S+\\s/, "").slice(0, 18)))); return hit ? hit.t.replace(/^\\S+\\s/, "").slice(0, 18) : null; })()`);
      if (!want) { t.check(`an option of quality "${q}"`, false, JSON.stringify(o)); return; }
      await pickText(want);
    };
    const toBw = async (b, max = 40) => { for (let i = 0; i < max && await g(`${BW}.beat`) !== b; i++) { if (await hasOpts()) break; await next(); await t.frames(SHOTS ? 24 : 8); } };

    await step("the master's", async () => {
      await useHot("registrar"); await pickOpt(/Enroll in a program/);
      let o = await opts();
      t.check(`the catalogue has the Master's (${JSON.stringify(o)})`, o.some(x => /Master's in Behavior Analysis · 400/.test(x)));
      await pickOpt(/Master's in Behavior Analysis/); await pickOpt(/Enroll · 400/);
      t.check(`without the certificate: one plain line, nothing charged (${(await dlgText()).slice(0, 60)})`, /for people with the certificate/.test(await dlgText()) && !await g(`${KO}.enrolled("abaMs")`));
      await closeAll();
      await g(`(() => { const sc = ${KD}.school(), t0 = ${D}.K.clock; sc.enrolled.abaCert = t0; for (const c of ["acro", "graph", "reinf", "ethics"]) sc.done[c] = { at: t0, grade: "A" }; sc.certs.abaCert = t0; return true; })()`);
      const c0 = await coins();
      await useHot("registrar"); await pickOpt(/Enroll in a program/); await pickOpt(/Master's in Behavior Analysis/); await pickOpt(/Enroll · 400/);
      t.check(`with it: −400 (${c0} → ${await coins()}), enrolled, the first class named (${(await dlgText()).slice(0, 80)})`, await coins() === c0 - 400 && await g(`${KO}.enrolled("abaMs")`) && /Billing Codes/.test(await dlgText()));
      await closeAll();
      // one evening class, played (the hand-up kind, with the master's own slides)
      await g(`(${KL}.force.slow = ${SHOTS ? 2 : 1}, true)`);
      await useHot("seat");
      for (let i = 0; i < 40 && await g(`${KL}.beat`) !== "slide1"; i++) { await next(); await t.frames(SHOTS ? 30 : 10); }
      await t.until(`${KLP}.beat === "slide1" && __lulu3d.ctx.dialogOpen`, "the first slide", 60000);
      await shots("ms-slide", 90);
      for (let i = 0; i < 40 && await g(`${KL}.beat`) !== "slide2"; i++) { await next(); await t.frames(SHOTS ? 30 : 10); }
      await t.until(`${KLP}.beat === "slide2" && __lulu3d.ctx.dialogOpen`, "the second slide", 60000);
      t.check(`Feigenbaum SAYS his line about the slide (${(await dlgText()).slice(0, 60)})`, /authorization/.test(await dlgText()) && await g(`${R}.data.slide.title`) === "THE AUTHORIZATION");
      for (let i = 0; i < 200 && await g(`${KL}.on`); i++) {
        if (await hasOpts()) { const k = await g(`(() => { const C = ${KD}.CLASSES.billing; const vis = [...document.querySelectorAll("#dialog .opt")].map(b => b.textContent); for (const r of C.rounds) { const a = r.opts.find(x => x[1])[0].replace(/^\\S+\\s/, "").slice(0, 16); if (vis.some(v => v.includes(a))) return a; } return null; })()`); await pickText(k); await t.until(`!document.querySelector("#dialog .opt")`, "the pick is taken", 20000); }
        else await next();
        await t.frames(6);
      }
      t.check(`Billing Codes and Other Tragedies: an A; the next class waits for TOMORROW (one a real day)`, await g(`(${KD}.school().done.billing || {}).grade`) === "A" && await g(`${KD}.KR.canAttend(${KD}.school(), "measure", ${D}.K.clock)`) === "day" && await g(`${KD}.KR.canAttend(${KD}.school(), "measure", ${D}.K.clock + ${DAY})`) === null);
      await closeAll();
      // (the other five evenings: careerskollege plays the kinds; here they are marked sat)
      await g(`(() => { const sc = ${KD}.school(), t0 = ${D}.K.clock; for (const c of ["measure", "plan", "superv", "insure", "group"]) sc.done[c] = { at: t0, grade: "B" }; sc.certs.abaMs = t0; sc.walk = ""; return true; })()`);
    });

    await step("the way in", async () => {
      await useHot("super");
      let o = await opts();
      t.check(`Mrs. Adler's desk offers the big exam to someone in the field (${JSON.stringify(o)})`, o.some(x => /Sit the big exam/.test(x)) && o.some(x => /Work as a technician/.test(x)));
      await pickOpt(/Sit the big exam/);
      t.check(`fieldwork first: twelve sessions on her chart (${(await dlgText()).slice(0, 70)})`, /twelve sessions on your chart\. You have 0/.test(await dlgText()));
      await closeAll();
      await g(`(() => { const s = ${D}.S(); s.n = s.n || {}; s.n.btSessions = 12; return true; })()`);
      const c0 = await coins();
      await useHot("super"); await pickOpt(/Sit the big exam/);
      await g(`(${D}.K.force.exam = "fail", true)`);
      await pickOpt(/Take the test · 250/);
      await closeAll();
      t.check(`a failed sitting: −250 once (${c0} → ${await coins()}), not a BCBA yet`, await coins() === c0 - 250 && !await g(`ctx.careers.has("bcba")`));
      await useHot("super"); await pickOpt(/Sit the big exam/);
      // (no wall since ci/limits #13 — "a price, not a lock": a same-day resit pays the proctor again, ≥ the exam's fee;
      //  Mrs. Adler SAYS it — "Again? Today?" — and nothing is taken until she picks it: careersworld9 checks the bar's)
      const again = await dlgText(), ro = await opts(8), fee = Math.max(0, ...ro.map(x => +((/Sit it again today[^0-9]*([0-9,]+)/.exec(x) || [])[1] || "0").replace(/,/g, "")));
      t.check(`…a resit the same day: she says so, and the proctor wants his fee again (${fee} ≥ 250), not free (${again.slice(0, 50)})`, /Again\?/.test(again) && fee >= 250 && !ro.some(x => /Take the test/.test(x)), JSON.stringify(ro));
      await closeAll();
      T0 += DAY; await g(`(${D}.K.clock = ${T0}, true)`);
      await useHot("super"); await pickOpt(/Sit the big exam/);
      await g(`(${D}.K.force.exam = "pass", true)`);
      await pickOpt(/Sit it again · paid/);
      await closeAll();
      t.check(`the big exam, the next day, NO second fee: (${c0} → ${await coins()}), a New BCBA, the cardigan + the three-badge lanyard in her closet`, await coins() === c0 - 250 && await g(`ctx.careers.has("bcba") && ctx.careers.rank("bcba") === 1 && ctx.clothes.owns("bc_cardi") && ctx.clothes.pieces.find(p => p.id === "bc_kit").shape === "career_bcba"`));
      await g(`(${D}.K.force.exam = null, true)`);
    });

    const caseDay = async (id, qs, pics) => {
      const pic = async (name, settle = 25) => { if (pics) await shots(name, settle); };
      await g(`(${BW}.force.case = ${JSON.stringify(id)}, ${BW}.force.slow = ${SHOTS ? 2 : 1}, true)`);
      await useHot("super"); await pickOpt(/My cases \(/); await pickOpt(/Start my shift/);
      if (!await t.until(`${BWP}.beat === "plan" && __lulu3d.ctx.dialogOpen && !!document.querySelector("canvas.careers-clip")`, "the case day: page one on the clipboard", 60000)) return null;
      if (pics) t.check("THE PLAN is a drawn sheet: what Mrs. Adler saw this week, three jotted lines, the goal still blank", await g(`(() => { const c = ctx.careers.debug.session.CLIP.st; return !!c && c.saw.length === 3 && !c.note; })()`) && await g(`ctx.clothes.current().top === "bc_cardi"`));
      await next();
      await opts(60); await pic("plan");
      await pickQ(qs[0]);
      await t.frames(SHOTS ? 50 : 6);
      if (pics) { t.check("…her goal goes onto page one in her handwriting, with Mrs. Adler's tick", await g(`(() => { const c = ctx.careers.debug.session.CLIP.st; return !!c && c.note.length > 12 && c.tick === ${JSON.stringify(qs[0])}; })()`)); await pic("plan-written", 10); }
      // the small chair
      await toBw("chair");
      for (let i = 0; i < 40 && !await g(`!!(${R}.luluPose && ${R}.luluPose.sit)`); i++) { if (await hasOpts()) break; await next(); await t.frames(SHOTS ? 30 : 12); }
      await t.until(`${BWP}.beat === "chair" && !!(__interiors.room.luluPose && __interiors.room.luluPose.sit) `, "she takes the second small chair", 60000);
      await t.until(`(__interiors.room.data.stars || []).length > 0 || document.querySelector("#dialog .opt")`, "the child asks on their own (a star)", 40000);
      // (the new technician walks to his chair after the child's star: on the fast clock 2 frames weren't always enough —
      //  wait for him to sit, ≤ 60 polls; the check below still fails if he never does)
      for (let i = 0; i < 60 && !await g(`(() => { const tc = ${R}.byId.bcTech; return !!(tc && tc.pose.sit); })()`); i++) await t.frames(5);
      await t.frames(SHOTS ? 22 : 2);
      const CH = await g(`(() => { const rt = ${R}, k = rt.byId.bcKid, tc = rt.byId.bcTech, me = rt.lulu.obj.position; return { kid: !!(k && k.pose.sit), tech: tc ? tc.name : null, techSit: !!(tc && tc.pose.sit), her: [+me.x.toFixed(1), +me.z.toFixed(1), +me.y.toFixed(2)], ids: rt.people.filter(p => p.castId).map(p => p.castId).join() }; })()`);
      if (pics) { t.check(`THE VERY SMALL CHAIR: a new technician and the child on the rug, her on the chair watching; both carry a shared-cast id — ${JSON.stringify(CH)}`, CH.kid && CH.techSit && CH.her[2] < -0.05 && /bt:.*:kid/.test(CH.ids) && /mate:\d/.test(CH.ids)); if (SHOTS) { await t.shot("chair-390x844"); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3); await t.shot("chair-844x390"); await t.page.setViewportSize({ width: 390, height: 844 }); } }
      for (let i = 0; i < 12 && !await hasOpts(); i++) { await next(); await t.frames(SHOTS ? 24 : 8); }
      await pic("chair-say");
      await pickQ(qs[1]);
      // the parent meeting
      for (let i = 0; i < 30 && !(await g(`${BW}.beat`) === "parent" && await hasOpts()); i++) { await next(); await t.frames(SHOTS ? 24 : 8); }
      await t.until(`__interiors.room.byId.bcParent && !__interiors.room.byId.bcParent.post`, "the parent reaches the table", 30000);
      const PM = await g(`(() => { const rt = ${R}, p = rt.byId.bcParent, me = rt.lulu.obj.position; return p ? [+p.p.obj.position.x.toFixed(1), +p.p.obj.position.z.toFixed(1), +me.x.toFixed(1), +me.z.toFixed(1), +rt.lulu.obj.rotation.y.toFixed(2), JSON.stringify(rt.faceTo), !!rt.busy, !!rt.auto, +Math.hypot(rt.vel.x, rt.vel.z).toFixed(2)] : null; })()`);
      if (pics) t.check(`THE PARENT MEETING: the parent and her behind the small table (${JSON.stringify(PM)})`, !!PM && Math.abs(PM[0] - 4.8) < 0.3 && Math.abs(PM[2] - 3.95) < 0.3);
      await pic("meet");
      await pickQ(qs[2]);
      // the phone tree
      for (let i = 0; i < 30 && !(await g(`${BW}.beat`) === "phone" && await hasOpts()); i++) { await next(); await t.frames(SHOTS ? 24 : 8); }
      if (pics) t.check(`THE PHONE TREE: she's on the phone (the phone in her raised hand), one menu (${(await opts()).length} picks)`, await g(`(() => { let has = false; ${R}.lulu.obj.traverse(o => { if (o.name === "Phone") has = true; }); return has && !!${R}.luluPose.facepalm; })()`) && (await opts()).length === 3);
      await pic("phone");
      await pickQ(qs[3]);
      for (let i = 0; i < 30 && await g(`${BW}.beat`) !== "done"; i++) { await next(); await t.frames(SHOTS ? 24 : 8); }
      await t.until(`${BWP}.beat === "done" && __lulu3d.ctx.dialogOpen`, "Mrs. Adler says how the day went", 30000);
      await pic("done", 220);
      for (let i = 0; i < 40 && await g(`${BW}.on`); i++) { await next(); await t.frames(10); }
      await t.until(`!__lulu3d.ctx.careers.onShift()`, "the shift is settled", 20000);
      await t.until(`!__interiors.room.people.some(p => /^bc/.test(p.id))`, "everyone has left the hall", 30000);
      await closeAll();
      return g(`({ last: ${BW}.last, paid: ${D}.ledger().coins, by: ${D}.ledger().by.bcba, top: ctx.clothes.current().top, lock: ${R}.lock, y: +${R}.lulu.obj.position.y.toFixed(2), clip: !!document.querySelector("canvas.careers-clip") })`);
    };

    await step("a case day", async () => {
      const c0 = await coins();
      const e = await caseDay("tuli", ["well", "well", "well", "well"], true);
      if (!e) return;
      t.check(`four right moments → ${JSON.stringify(e.last)}`, e.last && e.last.q === "well" && e.last.qs.join() === "well,well,well,well");
      t.check(`paid a New BCBA's band (150–190) inside the career day: ${e.paid}, +${(await coins()) - c0}`, e.paid >= 150 && e.paid <= 190 && e.by === 1 && (await coins()) - c0 >= e.paid);
      t.check(`she's on her feet, free to walk, her cardigan off, the clipboard gone (${JSON.stringify([e.y, e.lock, e.top, e.clip])})`, e.y === 0 && !e.lock && e.top !== "bc_cardi" && !e.clip);
    });

    await step("a clumsy day is still a kind one", async () => {
      const e = await caseDay("malky", ["bad", "bad", "bad", "bad"], false);
      if (!e) return;
      t.check(`every "bad" pick is HER misstep and the day still ends kindly: ${JSON.stringify(e.last)}`, e.last && e.last.q === "bad" && e.by === 2);
      const words = await g(`JSON.stringify([${RB}.calls, ${RB}.chair, ${RB}.parent, ${RB}.phone, ${RB}.examRounds])`);
      t.check("THE TONE RULE in the BCBA's data: nothing done to a child, no joke on a family, no diagnosis words", !/\b(restrain|punish|time.?out|tantrum|meltdown|autis|disorder|diagnos|comply|compliance|non-?verbal|hold (him|her) down|force|block (him|her)|stand between|out of reach|like a (boy|girl)|take (it|them) away)\b/i.test(words));
      t.check("every plan has three things SEEN and three goals (the child's own, a nice-but-not-ours, a wrong one)", await g(`${RB}.calls.every(c => c.saw.length === 3 && ["well", "okay", "bad"].every(q => c.plan.some(o => o.q === q && o.say)) && ctx.careers.debug.ROLES.bt.calls.some(k => k.id === c.child))`));
    });
  },
};
