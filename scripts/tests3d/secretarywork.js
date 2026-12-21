// 🗂️ LULU AS THE SECRETARY (features/secretary/work.js — ci/scandal, roadmap 66 slice 3, on corporate's front-desk rung):
//   • both pieces are on every company's front desk (Gold Star, Nebech, Shtark, Feldstein's paving) through corporate's own
//     ctx.corp.addWork — rung 1 (the secretary's) and 2, run by corporate's shift (its pay, ranks, count)
//   • 📂 the boss's file: file it unread → the boss's nod (rep), react trusted · keep a copy → features/scandal knows it (the
//     🗞️ notice; Gold Star is listed → stocks.know) · ring the sticky note → the rival's gamble, its odds said
//   • ✉️ the visitor with an envelope: the honest slot · the envelope = corporate's own crooked "kick" (its heat, its
//     clawback, BRIBERY) · coffee
//   • played in Gold Star's office (the real room, the real dialog) — pictures upright + sideways
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,react,power,cityhall,corporate,stocks,scandal,secretary,community,connect";
module.exports = {
  name: "secretarywork",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const SHOTS = process.argv.includes("--shots");
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.corp`, CD = `ctx.corp.debug`, W = `ctx.secretary.debug.WK`, room = `window.__interiors.room`;
    const shots = async name => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(14); await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(40); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    // a fake api like corporate's work.js hands a run(): picks by index, records what was said
    const api = (co, pick) => `({ co: ${JSON.stringify(co)}, row: ${C}.company(${JSON.stringify(co)}), said: [], say(w, t) { this.said.push(t); return Promise.resolve(); }, choose() { return Promise.resolve(${pick}); },
      effect(fx, why) { return ${C}.effect(${JSON.stringify(co)}, fx, why); }, crooked(play) { return ${C}.crooked(${JSON.stringify(co)}, play); }, force: null })`;

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    if (await g(`ctx.state`) !== "footRun") { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000); }
    await g(`(ctx.scandal.debug.reset(), ctx.scandal.debug.FORCE.month = "2027-3", ctx.scandal.debug.FORCE.holy = false, ${CD}.CF.force.shut = false, ${CD}.ST.force.hour = 11, true)`);

    await step("on every front desk", async () => {
      const on = await g(`["aba", "nebech", "shtark", "paving"].map(co => ["sec_file", "sec_envelope"].every(id => (${CD}.CALLS[co] || []).some(c => c.id === id && c.min === 1 && c.max === 2 && typeof c.run === "function")))`);
      t.check(`📂✉️ both pieces on Gold Star, Nebech, Shtark + Feldstein's front desks (${on})`, on.every(Boolean));
      t.check("🍊 …not on a company with no boss in the paper (Kumquat)", !(await g(`(${CD}.CALLS.kumquat || []).some(c => /^sec_/.test(c.id))`)));
    });

    await step("the boss's file", async () => {
      const r0 = await g(`${C}.books("aba").rep`);
      const q = await g(`${W}.DBG.fileRun(null, ${api("aba", 0)})`);
      t.check(`📎 filed unread → "${q}", the boss's nod on the books (rep ${r0} → ${await g(`${C}.books("aba").rep`)})`, q === "well" && (await g(`${C}.books("aba").rep`)) > r0);
      t.check("📎 …nothing learned", (await g(`ctx.scandal.held().length`)) === 0);
      const q2 = await g(`${W}.DBG.fileRun(null, ${api("aba", 1)})`);
      const h = await g(`ctx.scandal.held()[0] || null`);
      t.check(`📄 a copy kept → "${q2}": she knows something about Mr. Gelt, from the job`, q2 === "okay" && !!h && h.who === "gelt" && h.from === "job", JSON.stringify(h));
      t.check("📄 …the 🗞️ notice asks what to do with it", await g(`ctx.phone.where().notices.includes("scandal")`));
      const kn = await g(`(() => { try { return ctx.stocks.on ? ctx.stocks.knows("STICKR").some(k => /scandal:/.test(k.key)) : true; } catch (e) { return false; } })()`);
      t.check("📈 …Gold Star is listed: the market doesn't know yet, she does (trading on it = insider trading)", kn);
      const n0 = await g(`ctx.scandal.stories().length`);
      await g(`(ctx.scandal.debug.FORCE.roll = 0.99, true)`);
      const q3 = await g(`${W}.DBG.fileRun(null, ${api("aba", 2)})`);
      await g(`(ctx.scandal.debug.FORCE.roll = null, true)`);
      t.check(`📞 the sticky note → "${q3}": the rival bought it, and it's in the paper by her`, q3 === "bad" && (await g(`ctx.scandal.stories().length`)) > n0 && await g(`ctx.scandal.stories().some(s => s.who === "gelt" && s.src === "rival" && s.by === "lulu")`));
    });

    await step("the visitor with an envelope", async () => {
      const q = await g(`${W}.DBG.doorRun(null, ${api("nebech", 0)})`);
      t.check(`📅 the honest slot → "${q}"`, q === "well");
      const h0 = await g(`${CD}.SAVE.n.takes | 0`);
      const q2 = await g(`${W}.DBG.doorRun(null, ${api("nebech", 1)})`);
      const h1 = await g(`${CD}.SAVE.n.takes | 0`);
      t.check(`✉️ the envelope → "${q2}": corporate's own kickback rule ran (takes ${h0} → ${h1})`, q2 === "bad" && h1 === h0 + 1);
      const q3 = await g(`${W}.DBG.doorRun(null, ${api("nebech", 2)})`);
      t.check(`☕ coffee → "${q3}"`, q3 === "okay");
      t.check("Not now → no answer (the shift ends early, corporate's way)", (await g(`${W}.DBG.doorRun(null, ${api("nebech", 3)})`)) === null);
    });

    await step("in Gold Star's office", async () => {
      for (let i = 0; i < 6 && !(await g(`!!${CD}.CF.claimed`)); i++) { await g(`(${CD}.claimTick(), true)`); await t.frames(20); }
      await g(`${C}.enter("aba", ${CD}.frontHere())`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "corpOffice"`, "inside Gold Star", 60000)) return;
      await t.frames(30);
      // her at the front desk; the file piece through the room's own say/choose
      await g(`(() => { const rt = ${room}, a = (rt.data && rt.data.AT) || null; const d = ${CD}.AT.deskHer; rt.lulu.obj.position.set(d.x, 0, d.z); rt.lulu.obj.rotation.y = d.ry || 0; return true; })()`);
      await g(`(window.__sw = ${W}.DBG.fileRun(${room}, { co: "aba", row: ${C}.company("aba"), say: (w, t, x) => ${room}.say(w, t, x || {}), choose: (w, t, l, x) => ${room}.choose(w, t, l, x || {}), effect: (fx, why) => ${C}.effect("aba", fx, why), crooked: p => ${C}.crooked("aba", p), force: null }), true)`);
      let opts = [];
      for (let i = 0; i < 80 && !opts.length; i++) { await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(4); opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); }
      t.check(`📂 in the room: the boss hands her the file (${JSON.stringify(opts)})`, opts.some(x => /File it/.test(x)) && opts.some(x => /keep a copy/.test(x)) && opts.some(x => /sticky note/.test(x)) && opts.some(x => /Not now/.test(x)));
      await shots("file");
      await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => /File it/.test(b.textContent)); b.click(); b.click(); return true; })()`);
      for (let i = 0; i < 40 && await g(`ctx.dialogOpen`); i++) { await t.L(`import("./js/core/dialog.js").then(m => { m.dialogFastForward(); if (m.isOpen() && !m.isChoiceOpen()) m.closeDialog(); return true; })`); await t.frames(4); }
      t.check("📎 filed: the dialog closes, she's still in the office", !(await g(`ctx.dialogOpen`)) && await g(`__lulu3d.state === "interior"`));
    });
  },
};
