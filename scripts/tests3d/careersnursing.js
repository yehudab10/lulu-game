// 🩺 NURSING SCHOOL at the Kollege (roadmap 69; kollege/data.js › nursing): the REQUIRED way to the nurse's job — four
// classes with Mrs. Pollak, one of them hands-on with Mr. Felt, the cloth practice dummy (the cuff, the dial, his chart).
// Anyone who was already a nurse / had passed the hospital's test counts as a graduate (rules.js › grandfather).
// The hospital's own desk line is in careers1 (walked in through the hospital's real door).
// + the pictures (--shots): smoke-shots/3d-careersnursing-*.png, upright and sideways.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersnursing",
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

    await step("who counts as a graduate already (every saved state)", async () => {
      const G = await g(`(() => { const R2 = ${D}.R, mk = o => { const S0 = R2.fresh(); Object.assign(S0, o); return JSON.parse(JSON.stringify(S0)); }, t0 = 1765700000000;
        const role = { rank: 3, sp: 50, since: t0, rankAt: t0, strikes: [], susp: 0, branch: "" };
        const out = {};
        const A = R2.clean(mk({ roles: { nurse: role } })); out.nurse = [!!A.school.certs.nursing, A.roles.nurse.rank, A.roles.nurse.sp, A.school.walk];
        const B = R2.clean(mk({ past: { nurse: { rank: 2, quitAt: t0, firedAt: 0 } } })); out.past = [!!B.school.certs.nursing, B.past.nurse.rank];
        const C2 = R2.clean(mk({ exams: { triage: { at: t0, ready: t0 + 2 * 86400000 } } })); out.waiting = [!!C2.school.certs.nursing, C2.exams.triage.ready - C2.exams.triage.at];
        const D2 = R2.clean(mk({ tries: { triage: "2026-12-14" } })); out.failed = [!!D2.school.certs.nursing];
        const E = R2.clean(mk({})); out.fresh = [!!E.school.certs.nursing];
        const F = R2.clean(mk({ roles: { cop: role } })); out.cop = [!!F.school.certs.nursing];
        const twice = R2.clean(JSON.parse(JSON.stringify(A))); out.twice = [twice.school.certs.nursing === A.school.certs.nursing, twice.roles.nurse.rank];
        return out; })()`);
      t.check(`a NURSE keeps her job, rank and points and is a graduate — no ceremony owed (${JSON.stringify(G.nurse)})`, G.nurse[0] === true && G.nurse[1] === 3 && G.nurse[2] === 50 && G.nurse[3] === "");
      t.check(`someone who WAS a nurse (quit) is a graduate: she can come back as before (${JSON.stringify(G.past)})`, G.past[0] === true && G.past[1] === 2);
      t.check(`someone who PASSED the hospital's test and is waiting for the licence is a graduate: the wait runs on, no second fee (${JSON.stringify(G.waiting)})`, G.waiting[0] === true && G.waiting[1] === 2 * 86400000);
      t.check(`someone who only tried and failed, a brand-new player, a cop: not graduates (${JSON.stringify([G.failed, G.fresh, G.cop])})`, !G.failed[0] && !G.fresh[0] && !G.cop[0]);
      t.check(`loading twice changes nothing (${JSON.stringify(G.twice)})`, G.twice[0] === true && G.twice[1] === 3);
    });

    await step("the skills corner + enrolling", async () => {
      const C0 = await g(`(() => { const d = ${R}.data; return { dummy: !!d.dummy, at: d.dummy ? [+d.dummy.position.x.toFixed(1), +d.dummy.position.z.toFixed(1)] : null, cuff: d.cuff ? d.cuff.visible : null, dial: !!d.dial, chart: !!d.chart }; })()`);
      t.check(`Mr. Felt is part of the hall: on his stool in the front corner, the dial and his chart on the stand, no cuff on him (${JSON.stringify(C0)})`, C0.dummy && C0.dial && C0.chart && C0.cuff === false);
      await useHot("registrar"); await pickOpt(/Enroll in a program/);
      const o = await opts();
      t.check(`the catalogue has Nursing (${JSON.stringify(o)})`, o.some(x => /Nursing \(R\.N\.\) · 250/.test(x)));
      const c0 = await coins();
      await pickOpt(/Nursing/); await pickOpt(/Enroll · 250/);
      t.check(`−250 (${c0} → ${await coins()}), enrolled, the first class named (${(await dlgText()).slice(0, 80)})`, await coins() === c0 - 250 && await g(`${KO}.enrolled("nursing")`) && /Charting/.test(await dlgText()));
      await closeAll();
    });

    await step("NUR 110: her hands, Mr. Felt, the cuff, the dial, his chart", async () => {
      // (the other three evenings — hands up and the paddles: careerskollege plays those kinds — are marked sat; this is the last)
      await g(`(() => { const sc = ${KD}.school(), t0 = ${D}.K.clock - 2 * ${DAY}; for (const c of ["chart", "handover", "longshift"]) sc.done[c] = { at: t0, grade: "A" }; return true; })()`);
      await g(`(${KL}.force.slow = ${SHOTS ? 2 : 1}, true)`);
      const b = await coins();
      await useHot("seat");
      for (let i = 0; i < 60 && await g(`${KL}.beat`) !== "slide3"; i++) { await next(); await t.frames(SHOTS ? 30 : 10); }
      await t.until(`${KLP}.beat === "slide3" && __lulu3d.ctx.dialogOpen`, "the third slide", 60000);
      t.check(`MRS. POLLAK introduces him (${(await dlgText()).slice(0, 70)})`, /This is Mr\. Felt/.test(await dlgText()) && await g(`(${R}.people.find(p => /^prof/.test(p.id)) || {}).name`) === "Mrs. Pollak");
      await shots("slide", 90);
      const pickRight = async k => { const a = await g(`${KD}.CLASSES.vitals.rounds[${k}].opts.find(x => x[1])[0].replace(/^\\S+\\s/, "").slice(0, 14)`); await pickText(a); await t.until(`!document.querySelector("#dialog .opt")`, "the pick is taken", 20000); };
      const toOpts = async () => { for (let i = 0; i < 80 && !await hasOpts(); i++) { await next(); await t.frames(SHOTS ? 24 : 8); } };
      await toOpts();
      await t.until(`${KLP}.beat === "dummy1"`, "she's at the skills corner", 30000);
      const P0 = await g(`(() => { const me = ${R}.lulu.obj.position, d = ${R}.data.dummy.position; return { her: [+me.x.toFixed(1), +me.z.toFixed(1)], apart: +Math.hypot(me.x - d.x, me.z - d.z).toFixed(2), sit: !!(${R}.luluPose && ${R}.luluPose.sit) }; })()`);
      t.check(`she is ON HER FEET beside him, an arm's length away (${JSON.stringify(P0)})`, !P0.sit && P0.apart > 0.6 && P0.apart < 1.6);
      await shots("corner", 40);
      // (a wrong first pick, on purpose: the cuff really goes on his ankle, she crouches to it — then Mrs. Pollak moves it)
      await pickText("His ankle"); await t.until(`!document.querySelector("#dialog .opt")`, "the pick is taken", 20000);
      await t.until(`__interiors.room.data.cuff.visible && __lulu3d.ctx.dialogOpen`, "the cuff is on him", 20000);
      const AN = await g(`(() => { const c = ${R}.data.cuff, p = ${R}.luluPose || {}; return { y: +c.position.y.toFixed(2), hands: !!p.stop, crouch: +${R}.lulu.obj.scale.y.toFixed(2), bits: ${R}.def.shareBits(${R}) }; })()`);
      t.check(`a wrong pick is SEEN: the cuff on his ankle, her two hands out to it, crouched — and friends get the same hands (${JSON.stringify(AN)})`, AN.y < 0.5 && AN.hands && AN.crouch < 0.8 && AN.bits === 64);
      await shots("ankle", 50);
      await next();
      await t.until(`__interiors.room.data.cuff.position.y > 1 && !(__interiors.room.luluPose || {}).stop`, "the cuff is moved to his arm; she's standing again", 20000);
      const CU = await g(`(() => { const c = ${R}.data.cuff; return [+c.position.x.toFixed(2), +c.position.y.toFixed(2), +${R}.lulu.obj.scale.y.toFixed(2)]; })()`);
      t.check(`THE CUFF ends on his upper arm (${JSON.stringify(CU)})`, CU[0] > 0.28 && CU[0] < 0.42 && CU[1] > 1.05 && CU[1] < 1.22 && CU[2] === 1);
      await toOpts();
      await shots("cuff", 50);
      await pickRight(1);
      await t.until(`!!__interiors.room.data.dialRead && __lulu3d.ctx.dialogOpen`, "the needle settles, she's read it", 30000);
      const DI = await g(`(() => { let bulb = 0; ${R}.lulu.obj.traverse(o => { if (o.name === "PumpBulb") bulb++; }); const hd = ${R}.data.hoseDial, hb = ${R}.data.hoseBulb; return { v: +${R}.data.dialV.toFixed(2), read: ${R}.data.dialRead, squeeze: !!(${R}.luluPose || {}).clap, bulb, bits: ${R}.def.shareBits(${R}), hoses: !!(hd && hd.visible) + !!(hb && hb.visible) }; })()`);
      t.check(`THE DIAL: she squeezes the bulb (a hose to the cuff, the cuff's hose to the dial), the needle went up and came down to the reading, which she read (${JSON.stringify(DI)})`, DI.read === "118 / 76" && DI.v > 0.3 && DI.v < 0.5 && DI.squeeze && DI.bulb === 1 && DI.bits === 128 && DI.hoses === 2);
      await shots("dial", 60);
      await toOpts(); await pickRight(2);
      await t.until(`(__interiors.room.data.chartRows || []).length === 1 && __lulu3d.ctx.dialogOpen`, "it's on his chart", 20000);
      const CH = await g(`(() => { const me = ${R}.lulu.obj.position; return { pen: !!(${R}.luluPose || {}).point, at: [+me.x.toFixed(1), +me.z.toFixed(1)], row: ${R}.data.chartRows[0] }; })()`);
      t.check(`THE CHART: she stepped to the stand, her pen out, the line is on it (${JSON.stringify(CH)})`, CH.pen && Math.abs(CH.at[1] - 5.4) < 0.25 && /118\/76/.test(CH.row));
      await shots("chart", 60);
      for (let i = 0; i < 200 && await g(`${KL}.on`); i++) { await next(); await t.frames(6); }
      for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { await next(); await t.frames(8); }
      const a = await g(`({ grade: (${KD}.school().done.vitals || {}).grade, cert: !!${KD}.school().certs.nursing, walk: ${KD}.school().walk, cuff: ${R}.data.cuff.visible, seatY: +${R}.lulu.obj.position.y.toFixed(2), lock: ${R}.lock })`);
      t.check(`two of three: a B, the programme finished, a ceremony owed, no coin paid for a class (${b} → ${await coins()}); the cuff's off him, she's free (${JSON.stringify(a)})`, a.grade === "B" && a.cert && a.walk === "nursing" && await coins() === b && a.cuff === false && !a.lock);
      await closeAll();
    });
  },
};
