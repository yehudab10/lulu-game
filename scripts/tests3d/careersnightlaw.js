// ⚖️ NIGHT LAW at the Kollege (roadmap 69; kollege/data.js › nightLaw): THE LAW DEGREE (2026-12-18) — four evening
// classes, open to anyone; the courthouse's bar asks for it (careerslaw plays that desk). A lawyer from before keeps her
// job and may still take it as a way UP: 300, one class a real day; finishing it grants service points toward her next
// rank, once, and stands in for the connection the top rank asks for. Walked into through the Kollege's real door.
// + the pictures (--shots): smoke-shots/3d-careersnightlaw-*.png, upright and sideways.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersnightlaw",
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

    const play = async (cls, pics) => {
      await g(`(${KL}.force.slow = ${SHOTS ? 2 : 1}, true)`);
      await useHot("seat");
      if (pics) {
        for (let i = 0; i < 40 && await g(`${KL}.beat`) !== "slide2"; i++) { await next(); await t.frames(SHOTS ? 30 : 10); }
        await t.until(`${KLP}.beat === "slide2" && __lulu3d.ctx.dialogOpen`, "the second slide", 60000);
        for (let i = 0; i < 40 && await g(`${KL}.beat`) !== "slide3"; i++) { await next(); await t.frames(SHOTS ? 30 : 10); }
        await t.until(`${KLP}.beat === "slide3" && __lulu3d.ctx.dialogOpen`, "the third slide", 60000);
        const SL = await g(`({ title: ${R}.data.slide.title, prof: (${R}.people.find(p => /^prof/.test(p.id)) || {}).name })`);
        t.check(`PROFESSOR KIRSCHENBAUM is at the lectern and SAYS her line about the slide (${JSON.stringify(SL)}; ${(await dlgText()).slice(0, 60)})`, SL.title === "VOLUME" && /Kirschenbaum/.test(SL.prof || "") && /salt/.test(await dlgText()));
        await shots("slide", 90);
      }
      let shot = false;
      for (let i = 0; i < 240 && await g(`${KL}.on`); i++) {
        if (await hasOpts()) {
          if (pics && !shot) { shot = true; await shots("hands", 30); }
          const k = await g(`(() => { const C = ${KD}.CLASSES[${JSON.stringify(cls)}]; const vis = [...document.querySelectorAll("#dialog .opt")].map(b => b.textContent); const cut = x => x[0].replace(/^\\S+\\s/, "").slice(0, 16); for (const r of C.rounds) { if (!r.opts.every(x => vis.some(v => v.includes(cut(x))))) continue; const a = r.opts.find(x => x[1])[0].replace(/^\\S+\\s/, "").slice(0, 16); if (vis.some(v => v.includes(a))) return a; } return null; })()`);
          await pickText(k); await t.until(`!document.querySelector("#dialog .opt")`, "the pick is taken", 20000);
        } else await next();
        await t.frames(6);
      }
    };

    await step("not a lawyer yet: Night Law is the law degree, open to her", async () => {
      await useHot("registrar"); await pickOpt(/Enrol in a programme/);
      const o = await opts();
      t.check(`the catalogue has Night Law, the law degree (${JSON.stringify(o)})`, o.some(x => /Night Law \(J\.D\., Evenings\) · 300/.test(x)));
      const c0 = await coins();
      await pickOpt(/Night Law/);
      const o2 = await opts();
      t.check(`no "lawyers only" line: the pitch says it's the degree, with Enrol · 300 (${(await dlgText()).slice(0, 70)} ${JSON.stringify(o2)})`, /The law degree/.test(await dlgText()) && o2.some(x => /Enrol · 300/.test(x)) && !/is for lawyers/.test(await dlgText()));
      await pickOpt(/Not now/);
      t.check("Not now charges nothing", await coins() === c0 && !await g(`${KO}.enrolled("nightLaw")`));
      await closeAll();
    });

    await step("a lawyer enrols and sits LAW 310", async () => {
      await g(`(${D}.hire("lawyer"), true)`);
      const r0 = await g(`({ rank: ctx.careers.rank("lawyer"), sp: ${D}.S().roles.lawyer.sp })`);
      t.check(`she's a lawyer from before the degree was asked for (${JSON.stringify(r0)}) — she practises; for her it's a way UP`, r0.rank === 1 && await g(`ctx.careers.has("lawyer")`));
      const c0 = await coins();
      await useHot("registrar"); await pickOpt(/Enrol in a programme/); await pickOpt(/Night Law/); await pickOpt(/Enrol · 300/);
      t.check(`−300 (${c0} → ${await coins()}), enrolled, the first class named (${(await dlgText()).slice(0, 80)})`, await coins() === c0 - 300 && await g(`${KO}.enrolled("nightLaw")`) && /Objecting, Loudly/.test(await dlgText()));
      await closeAll();
      await play("object", true);
      t.check(`Objecting, Loudly: an A; the next class waits for TOMORROW (one a real day)`, await g(`(${KD}.school().done.object || {}).grade`) === "A" && await g(`${KD}.KR.canAttend(${KD}.school(), "hours", ${D}.K.clock)`) === "day" && await g(`${KD}.KR.canAttend(${KD}.school(), "hours", ${D}.K.clock + ${DAY})`) === null);
      await closeAll();
    });

    await step("the last evening: the degree moves her career along, once", async () => {
      // (the two middle evenings — the board and the paddles: careerskollege plays those kinds — are marked sat)
      await g(`(() => { const sc = ${KD}.school(), t0 = ${D}.K.clock; for (const c of ["hours", "lawethics"]) sc.done[c] = { at: t0, grade: "B" }; return true; })()`);
      T0 += 3 * DAY; await g(`(${D}.K.clock = ${T0}, true)`);
      const b = await g(`({ rank: ctx.careers.rank("lawyer"), sp: ${D}.S().roles.lawyer.sp, coins: L3.wallet.coins })`);
      await play("closing", false);
      for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { await next(); await t.frames(8); }
      const a = await g(`({ rank: ctx.careers.rank("lawyer"), sp: ${D}.S().roles.lawyer.sp, coins: L3.wallet.coins, cert: !!${KD}.school().certs.nightLaw, walk: ${KD}.school().walk })`);
      t.check(`Night Law finished: +30 service points (${b.sp} → ${a.sp}), up a rank (${b.rank} → ${a.rank}), NOT a coin (${b.coins} → ${a.coins}), a ceremony owed`, a.cert && a.sp === b.sp + 30 && a.rank === b.rank + 1 && a.coins === b.coins && a.walk === "nightLaw");
      // the top rank's connection: the degree stands in for it
      const top = await g(`(() => { const R2 = ${D}.R, rec = { rank: 4, sp: 999, rankAt: 0 }; const S0 = ${D}.S(); const had = S0.school.certs.nightLaw; const withIt = ${D}.addSp ? true : false; delete S0.school.certs.nightLaw; S0.roles.lawyer.rank = 4; S0.roles.lawyer.sp = 999; S0.roles.lawyer.rankAt = 0; const n1 = ${D}.addSp("lawyer", 1); S0.school.certs.nightLaw = had; const n2 = ${D}.addSp("lawyer", 1); return { without: n1, with: n2 }; })()`);
      t.check(`the top rank asks for a connection — the degree IS one (${JSON.stringify(top)})`, top.without == null && top.with === 5);
      t.check("the Registrar has nothing more of it to sell her", !(await (async () => { await useHot("registrar"); const o1 = await opts(); if (!o1.some(x => /Enrol/.test(x))) { await pickOpt(/Not now/); return []; } await pickOpt(/Enrol in a programme/); const o2 = await opts(); await pickOpt(/Not now/); return o2; })()).some(x => /Night Law/.test(x)));
      await closeAll();
    });
  },
};
