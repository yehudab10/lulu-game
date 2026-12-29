// 💼 CAREERS, stage 2 — 🗂️ THE CLERK (features/careers/clerkshift.js + roles/clerk.js; plan §6.5):
//   • every open City Hall window ASKS (rule 13, cityhall's own addWindowHook): "Work here (a clerk)" among its own
//   • the civil service test (40 coins, a sink) → a Temp, the lanyard in her closet
//   • a shift INDOORS: she goes behind the glass of the window with the sign; the line comes to her one at a time — a
//     person walks up, a FORM on the counter, a picked answer, the STAMP on the form, he walks off; then she's back out
//     front, paid inside the career cap; closing the window early pays for what was done
//   • a shift found outside its room (a reload) ends, paid for what was done
// + the pictures (--shots): smoke-shots/3d-careers2-*.png, upright and sideways.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careers2",
  fast: !SHOTS,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,cityhall,careers,atmos",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, CK = `ctx.careers.debug.clerk.CK`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 60) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(4); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const drain = async (max = 40) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.closed) { await t.frames(6); if (!await g(`ctx.dialogOpen`)) return true; } if (r.opts) return false; await t.frames(4); } return false; };
    const shots = async (name, settle = 12) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const useHot = id => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("🗂️ the clerk's stage is on in this test", await g(`${C}.stage("clerk") === true`));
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
    const DAY = 86400000;
    let T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);
    // (the Taxes window is the one with the sign: Permits + Complaints are open)
    await t.L(`import("./js/features/cityhall/state.js").then(m => { m.force.closed = 1; return true; })`);
    await g(`(ctx.cityhall.enter(), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "cityhall"`, "inside city hall", 60000)) return;
    await t.frames(20);

    await step("window", async () => {
      await useHot("win_permits");
      const o = await opts();
      t.check(`rule 13: the Permits window's menu has "Work here (a clerk)" among its own (${JSON.stringify(o)})`, o.some(x => /Work here \(a clerk\)/.test(x)) && o.length >= 3);
      await shots("window-ask");
      const c0 = await coins();
      await pickOpt(/Work here \(a clerk\)/);
      const o2 = await opts();
      t.check("…the pitch: the test is 40 coins, hers to take or not now", o2.some(x => /Take the test · 40/.test(x)) && o2.some(x => /Not now/.test(x)), JSON.stringify(o2));
      await g(`(${D}.K.force.exam = "pass", true)`);
      await pickOpt(/Take the test/);
      await drain();
      t.check(`passed: −40 (${c0} → ${await coins()}), a Temp, the lanyard in her closet (a drawn shape)`, await coins() === c0 - 40 && await g(`${C}.has("clerk") && ${C}.rank("clerk") === 1 && ctx.clothes.owns("ck_lanyard") && ctx.clothes.pieces.find(p => p.id === "ck_lanyard").shape === "career_clerk"`));
      await g(`(${D}.K.force.exam = null, true)`);
      // (whatever else the window asks after: close it)
      for (let i = 0; i < 6 && await g(`ctx.dialogOpen`); i++) { if (await hasOpts()) await pickOpt(/Not now|That's all|Just chatting/); else await advance(); await t.frames(4); }
    });

    await step("shift", async () => {
      await g(`(window.__was = { x: ${R}.lulu.obj.position.x, z: ${R}.lulu.obj.position.z }, true)`);
      await useHot("win_permits");
      await pickOpt(/My shift \(Temp\)/);
      await pickOpt(/Start my shift/);
      // "You're behind the glass now. Next!" → the first of the line walks up → his form, his question
      const o = await opts(120);
      const st = await g(`(() => { const rt = ${R}, me = rt.lulu.obj.position, w = rt.hots.find(h => /^win_/.test(h.id) && !h.who), cur = ${CK}.cur; return { on: ${C}.onShift(), lock: !!rt.lock, behind: me.z < w.z - 1.2 && Math.abs(me.x - w.x) < 0.4, acc: ctx.clothes.current().acc, n: ${D}.S().shift.calls.length,
        who: cur && cur.rec ? { d: Math.hypot(cur.rec.p.obj.position.x - w.x, cur.rec.p.obj.position.z - w.z), name: cur.rec.name } : null, form: !!(cur && cur.form && cur.form.visible && cur.form.parent) }; })()`);
      t.check(`on shift as a clerk: BEHIND the glass of the window with the sign, held there, the lanyard on (${JSON.stringify(st)})`, st.on === "clerk" && st.lock && st.behind && st.acc === "ck_lanyard" && st.n >= 3 && st.n <= 4);
      t.check("…the first of the line has walked up to her window, his FORM is on the counter", !!st.who && st.who.d < 0.6 && st.form);
      t.check(`…he asks, three picked answers + "Not now" (${JSON.stringify(o).slice(0, 140)})`, (o.length === 4 || (o.length === 5 && o.slice(0, 4).some(x => /💵/.test(x)))) && /Not now/.test(o[o.length - 1])          /* (some have a fee to offer besides) */);
      t.check("…his own face in the box", await t.L(`!!document.querySelector("#dialog .dlg-face")`));
      await t.frames(SHOTS ? 40 : 4);
      const gone = await g(`__interiors.room.people.filter(q => q.p && q.p.obj.visible && q.p.obj.userData.fadedNow).map(q => q.id)`);
      t.check("nobody in her window's picture is see-through (one was all eyebrows and arms)", !gone.length, gone.join(", "));
      await shots("line-ask");
      // answer the first one by hand (whatever is first), the rest forced "well"
      await t.L(`(() => { const b = document.querySelector("#dialog .opt"); b.click(); b.click(); return true; })()`);
      await t.frames(SHOTS ? 70 : 50);
      t.check("the STAMP is on his form (a drawn mark), counted", await g(`${CK}.stats.stamps === 1`));
      await shots("stamped", 2);
      await g(`(${CK}.force.pick = "well", true)`);
      const c0 = await coins();
      for (let i = 0; i < 200 && await g(`!!${C}.onShift()`); i++) { await advance(); await t.frames(6); }
      await drain();
      const end = await g(`(() => { const rt = ${R}, me = rt.lulu.obj.position; return { on: ${C}.onShift(), lock: !!rt.lock, back: Math.hypot(me.x - __was.x, me.z - __was.z) < 0.3, served: ${CK}.stats.served, paid: ${D}.ledger().coins, by: ${D}.ledger().by.clerk, sp: ${D}.S().roles.clerk.sp, acc: ctx.clothes.current().acc }; })()`);
      t.check(`every one of the line served → the shift is over: she's back out front, free to walk (${JSON.stringify(end)})`, !end.on && !end.lock && end.back && end.served >= 3);
      t.check(`…paid a Temp's band (80–110, + earn's first-job bonus once): ${end.paid} in the career day, +${(await coins()) - c0} coins, SP ${end.sp}`, end.paid >= 80 && end.paid <= 110 && (await coins()) - c0 >= end.paid && end.by === 1 && end.sp >= 2);
      t.check("…the lanyard came off with the shift", end.acc !== "ck_lanyard");
      await t.frames(SHOTS ? 10 : 420);
      t.check("…nobody of the line is left standing in the lobby, no form on the counter", await g(`!${CK}.cur && ${R}.people.every(q => !/^careerLine/.test(q.id))`) || SHOTS);
      await g(`(${CK}.force.pick = null, true)`);
    });

    await step("early", async () => {
      await useHot("win_permits");
      await pickOpt(/My shift \(Temp\)/); await pickOpt(/Start my shift/);
      const o = await opts(120);
      const c0 = await coins();
      await pickOpt(/Not now/);
      await drain();
      t.check(`closing the window early (Not now at the first of the line): the shift ends, nothing done = nothing paid, she's free (${JSON.stringify(o).slice(0, 60)})`, !await g(`${C}.onShift()`) && await coins() === c0 && !await g(`${R}.lock`));
      // a shift found outside its room (a reload mid-shift) ends by itself
      await g(`(() => { ${D}.ledger().by = {}; ${D}.K.log.length = 0; ${D}.start("clerk", 5); return true; })()`);
      await t.frames(20);
      const lg = await g(`${D}.K.log.filter(e => e.ev === "shift").map(e => (e.on ? "on" : "off:" + e.why))`);
      t.check(`a clerk shift found outside its room (as after a reload) ends by itself: no street beacon, no doors, no stuck shift (${JSON.stringify(lg)})`, lg[0] === "on" && /^off/.test(lg[1] || "") && !await g(`${C}.onShift()`));
    });
  },
};
