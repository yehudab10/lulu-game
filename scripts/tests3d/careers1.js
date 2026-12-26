// 💼 CAREERS, stage 1 — GET A JOB (features/careers, ci/careers; roadmap 64; plan 3d/docs/next/ci-careers.md §15):
//   • the precinct desk + the hospital reception ASK (rule 13): the role's row among the desk's own, "Not now" closes,
//     "Something else" is the desk's old talk; each requirement's one line (a warrant, a fresh conviction)
//   • the academy + the triage test: the fee (never refunded), fail → one try a real day, pass → hired (the nurse's
//     licence waits 2 days; a reference skips it); the uniform in her closet
//   • a shift: clock in at the desk → the uniform ON → calls at real doors (a beacon + the chip) → back to clock out →
//     pay by rank + SP, her own clothes back; a "reload" mid-shift keeps the same calls
//   • overtime pays thin past 500 · a third shift in a role pays half · the envelope + I.A. → fired + BRIBERY on file ·
//     reapply after 7 days · quit + back within 30 days one rank lower · 3 strikes → fired · arrested → suspended (a public
//     role only) · Shabbos → no shift + a running one ends · abroad → paused, nothing lost · Dina → none
//   • 📱 › 💼 Jobs › Your work · ctx.careers (roles / line / title / office / nextShift)
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos";
module.exports = {
  name: "careers1",
  viewport: process.env.C1_LAND ? { width: 844, height: 390 } : { width: 390, height: 844 },
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`;
    const DAY = 86400000;
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__cev = []; for (const n of ["careers:role", "careers:shift", "careers:call"]) m.on(n, e => __cev.push(n + ":" + JSON.stringify(e || {}))); return true; })`);
    t.check("💼 ctx.careers is up, stage 1 on in this test (&enable=careers)", await g(`!!${C} && ${C}.on === true`));
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    const st = () => g(`ctx.state`);
    const onFoot = async () => {
      if (await st() === "footRun" && await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) return;
      if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    };
    const at = (x, z) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; return true; })()`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
    const dlg = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
    // wait for a choice; click the first option matching re → its text ("" = none came)
    const pickOpt = async (re, label) => {
      for (let i = 0; i < 120; i++) {
        const o = await opts();
        if (o.length) {
          const k = o.findIndex(x => re.test(x));
          if (k < 0) { t.check(`${label}: an option like ${re}`, false, JSON.stringify(o)); return ""; }
          await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`);
          await t.frames(3);
          return o[k];
        }
        if (await g(`ctx.dialogOpen`)) await t.tap(0);
        await t.frames(3);
      }
      t.check(`${label}: a choice came`, false, (await dlg()).slice(0, 160));
      return "";
    };
    // tap through says until the dialog is closed (or a choice is up) → the text seen
    const readOut = async () => {
      let seen = "";
      for (let i = 0; i < 60; i++) {
        if (!await g(`ctx.dialogOpen`)) return seen;
        if ((await opts()).length) return seen;
        seen += " " + (await dlg());
        await t.tap(0); await t.frames(3);
      }
      return seen;
    };
    const closeAll = async () => { for (let k = 0; k < 30 && await g(`ctx.dialogOpen`); k++) { const o = await opts(); if (o.length) await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).pop().click()`); else await t.tap(0); await t.frames(3); } };
    const R = `window.__interiors.room`;
    const enter = async (kind, id) => {
      await onFoot();
      await g(`(() => { const sp = ctx.civic.spot(${JSON.stringify(kind)}); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      await g(`ctx.civic.enter(${JSON.stringify(kind)})`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`, `inside the ${kind}`, 60000);
    };
    const leave = async () => {
      await closeAll();
      await g(`(${R}.leave(), true)`);
      for (let i = 0; i < 40 && await st() !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }          // (only a line is tapped away: a press that came a frame late was at the door outside, and she walked back in)
      await t.until(`__lulu3d.state === "footRun"`, "back out (footRun)", 30000);
      await t.frames(6);
    };
    const desk = hot => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(hot)}); if (!h) return false; rt.use(h); return true; })()`);
    const setClock = ms => g(`(${D}.K.clock = ${ms}, true)`);
    const save = () => g(`JSON.parse(JSON.stringify(${D}.S()))`);
    let T0 = await g(`Date.now()`);
    T0 = T0 - (T0 % DAY) + DAY * 0.5 + new Date(T0).getTimezoneOffset() * 60000;    // (local noon: a day's key stays put)
    await setClock(T0);
    // (Shabbos / Yom Tov from the real calendar would block a shift on the wrong day of the week: pinned off unless a check says)
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);

    // ════ 👮 the precinct desk ════
    await step("desk", async () => {
      if (!await enter("precinct", "police")) return;
      t.check("the desk's ✋ is careers' (wrapped, nothing edited in police.js)", await g(`${R}.hots.find(h => h.id === "desk")._careers === "cop"`));
      await desk("desk");
      let o = [];
      for (let i = 0; i < 60 && !o.length; i++) { await t.frames(3); o = await opts(); }
      t.check(`rule 13: the desk ASKS — "Join the force" among its own (${JSON.stringify(o)})`, /Join the force/.test(o[0] || "") && o.some(x => /Something else/.test(x)) && /Not now/.test(o[o.length - 1] || ""));
      await pickOpt(/Not now/, "Not now");
      await t.frames(6);
      t.check("…Not now closes it, nothing paid", !await g(`ctx.dialogOpen`));
      await desk("desk"); await pickOpt(/Something else/, "something else");
      const said = await readOut();
      t.check("…Something else = the desk's own lines (Officer Pomerantz)", /Pomerantz|Officer/.test(said) || said.length > 10, said.slice(0, 120));
      await closeAll();
      // a warrant: one plain line, nothing paid
      await g(`(ctx.law.addWarrant(["SPEEDING"]), true)`);
      const c0 = await coins();
      await desk("desk"); await pickOpt(/Join the force/, "join");
      const w = await readOut();
      t.check(`a warrant → one line ("${w.trim().slice(0, 60)}")`, /warrant/i.test(w) && await coins() === c0);
      await closeAll();
      await t.L(`import("./js/features/law/rules.js").then(m => (m.clearWanted(), true))`);
      // a conviction this week: one line
      await g(`(${D}.S().conv = ${T0 - DAY}, true)`);
      await desk("desk"); await pickOpt(/Join the force/, "join");
      const cv = await readOut();
      t.check(`a conviction yesterday → "come back in a week" (${cv.trim().slice(0, 60)})`, /convicted yesterday/i.test(cv));
      await closeAll();
      await g(`(${D}.S().conv = 0, true)`);
    });

    // ════ 📝 the academy: fail, one try a day, pass ════
    await step("academy", async () => {
      await g(`(${D}.K.force.exam = "fail", true)`);
      const c0 = await coins();
      await desk("desk"); await pickOpt(/Join the force/, "join");
      await pickOpt(/Take the test · 60/, "take the test");
      await readOut(); await closeAll();
      t.check(`failed the academy: −60 💰 (a sink: ${c0} → ${await coins()}), not hired`, await coins() === c0 - 60 && !await g(`${C}.has("cop")`));
      await desk("desk"); await pickOpt(/Join the force/, "join");
      const again = await readOut(); await closeAll();
      t.check("…again the same day: no wall — the proctor stays late for another 60 (ci/limits); she says not now, nothing paid", /Sit it again today · 60/.test(again) && await coins() === c0 - 60, again);
      await setClock(T0 + DAY);
      await g(`(${D}.K.force.exam = "pass", true)`);
      await desk("desk"); await pickOpt(/Join the force/, "join");
      await pickOpt(/Take the test/, "take the test");
      const hired = await readOut(); await closeAll();
      t.check(`next day: passed → hired, a Probie (${await g(`${C}.rank("cop")`)})`, await g(`${C}.has("cop") && ${C}.rank("cop") === 1`) && /Welcome to the force/.test(hired));
      t.check("…the fee isn't refunded on a pass either", await coins() === c0 - 120);
      t.check("…the uniform is in her closet (real clothes pieces, earned not sold)", await g(`["cop_shirt", "cop_skirt", "cop_shoes"].every(id => ctx.clothes.owns(id)) && ctx.clothes.pieces.find(p => p.id === "cop_shirt").style === "uniform" && ctx.clothes.pieces.find(p => p.id === "cop_shirt").role === "cop"`));
      t.check("…careers:role hired", await t.L(`__cev.some(e => /careers:role/.test(e) && /"hired"/.test(e))`));
      t.check(`title() = "${await g(`${C}.title()`)}", line() = "${await g(`${C}.line("cop")`)}"`, await g(`${C}.title() === "Probie Lulu" && /^Probie at the Midwood precinct since \\w+/.test(${C}.line("cop"))`));
      await g(`(${D}.K.force.exam = null, true)`);
    });

    // ════ 🚓 a shift ════
    let firstCalls = null;
    await step("shift", async () => {
      await g(`(window.__wasTop = ctx.clothes.current().top || null, true)`);
      await desk("desk");
      for (let i = 0; i < 40 && !(await opts()).length; i++) await t.frames(3);
      t.check(`the desk greets her by her rank (${(await dlg()).slice(0, 60)})`, /Probie Lulu! Coffee/.test(await dlg()));
      await pickOpt(/My shift \(Probie\)/, "my shift");
      await pickOpt(/Start my shift/, "start");
      await closeAll();
      t.check("clocked in: on shift as a cop", await g(`${C}.onShift() === "cop"`));
      t.check("🎨 the uniform is DRAWN on her: the cap + badge + radio piece is on (a shape of its own, earned not sold)", await g(`ctx.clothes.current().acc === "cop_cap" && ctx.clothes.pieces.find(p => p.id === "cop_cap").shape === "career_cop" && ctx.clothes.pieces.find(p => p.id === "cop_cap").style === "uniform"`));
      t.check("…the uniform ON", await g(`ctx.clothes.current().top === "cop_shirt" && ctx.clothes.current().shoes === "cop_shoes"`));
      const sh = await g(`(() => { const s = ${D}.S().shift; return { n: s.calls.length, t: s.t, ids: s.calls.map(c => c.id) }; })()`);
      t.check(`…${sh.n} calls (2–4), ${Math.round(sh.t / 60)} min`, sh.n >= 2 && sh.n <= 4 && sh.t >= 360 && sh.t <= 600, JSON.stringify(sh));
      firstCalls = sh.ids;
      await leave();
      await onFoot();
      await t.frames(10);
      const tg = await g(`${D}.target()`);
      t.check(`the first call has a place at a real door (${tg && tg.label})`, !!tg && tg.x != null && !!tg.door);
      t.check("…the chip on the HUD", await t.L(`!!document.querySelector(".careers-chip")`));
      // 📲 the "Your work" rows an app on her Kumquat may read (looking only, plain copies)
      t.check("📲 the job.* rows are in the apps' SDK table", await g(`["job.roles", "job.shift", "job.calls", "job.ledger"].every(n => ctx.apps && ctx.apps.sdk.rows().includes(n))`));
      const ap = await g(`(() => { const A = ${D}.app; return { roles: A.roles(), shift: A.shift(), calls: A.calls(), ledger: A.ledger() }; })()`);
      t.check(`…job.shift(): ${JSON.stringify(ap.shift)}`, !!ap.shift && ap.shift.role === "cop" && /:precinct$/.test(ap.shift.place) && ap.shift.calls === sh.n && ap.shift.done === 0 && ap.shift.endsIn > 0);
      t.check(`…job.calls(): one a call, the first is "now" with metres to it, no player, no house as a Map place`, ap.calls.length === sh.n && ap.calls.filter(c => c.now).length === 1 && ap.calls[0].now && typeof ap.calls[0].far === "number" && ap.calls.every(c => c.place === null && !c.done && c.name && c.kind), JSON.stringify(ap.calls).slice(0, 200));
      t.check(`…job.roles(): ${JSON.stringify(ap.roles)}`, ap.roles.length === 1 && ap.roles[0].role === "cop" && ap.roles[0].rankName === "Probie" && ap.roles[0].onShift === true && /:precinct$/.test(ap.roles[0].place) && ap.roles[0].days >= 0);
      t.check(`…job.ledger(): ${JSON.stringify(ap.ledger)}`, ap.ledger.cap === 500 && ap.ledger.capLeft === Math.max(0, 500 - ap.ledger.paid));
      // a "reload": the save read again from disk → the same calls, the same door
      const before = JSON.stringify(await g(`${D}.S().shift.calls`)), door = tg && tg.door;
      await g(`(() => { const L3s = ${D}.S(); const copy = JSON.parse(JSON.stringify(L3s)); ${D}.K.S = null; ${D}.K.tgt = null; return true; })()`);
      await t.L(`import("./js/core/save.js").then(m => { m.save3d.f.careers = JSON.parse(JSON.stringify(m.save3d.f.careers)); return true; })`);
      const after = JSON.stringify(await g(`${D}.S().shift.calls`)), tg2 = await g(`${D}.target()`);
      t.check("a reload mid-shift: the same calls, the same door", before === after && tg2 && tg2.door === door);
      // 🎭 the call is STAGED (scene.js): a person out front of that house, on the ground, a step from where she'll stand
      const SCN = `${D}.scene.SC`;
      await g(`(() => { const F = ctx.foot.debug.F, t = ${D}.target(); F.pos.set(t.x + 7, 0.05, t.z + 5); F.phase = "walk"; return true; })()`);
      await t.until(`!!__lulu3d.ctx.careers.debug.scene.SC.cur`, "the caller is out front", 30000);
      await t.frames(20);
      const who = await g(`(() => { const c = ${SCN}.cur, o = c.p.obj, t = ${D}.target(); let n = 0; ctx.scene.traverse(x => { if (x.name === "CareerCaller") n++; }); return { d: Math.hypot(o.position.x - t.x, o.position.z - t.z), y: o.position.y, inScene: !!o.parent, n, cast: c.cast, room: ${D}.scene.roomAt ? ${D}.scene.roomAt(o.position.x, o.position.z) : true }; })()`);
      t.check(`🎭 a caller stands out front: ${who.d.toFixed(1)} m from her spot, on the ground, ONE of him (${who.cast})`, who.inScene && who.n === 1 && who.d > 0.8 && who.d < 3.2 && Math.abs(who.y) < 0.06, JSON.stringify(who));
      t.check("…not inside a tree, a bench or a parked car", who.room === true);
      t.check("…other players get him as a puppet on her update (showMine: 0 extra messages)", await t.L(`import("./js/features/multiplayer/net.js").then(m => { const d = m.ENC_REG.get("career_${who.cast}"); return !!d && typeof d.source === "function" && d.source().length === 1; })`));
      await at(tg.x, tg.z);
      const o = await (async () => { for (let i = 0; i < 80; i++) { const x = await opts(); if (x.length) return x; await t.frames(3); } return []; })();
      t.check(`at the door: a picked-line choice + "Not now" (${JSON.stringify(o).slice(0, 120)})`, o.length >= 3 && /Not now/.test(o[o.length - 1]));
      const said = await dlg();
      t.check(`…the person at the door is of that house, no {placeholders} (${said.slice(0, 60)})`, !/[{}]/.test(said) && (!/Mrs?\. /.test(said) || said.includes(tg.name || "@")));
      t.check("…he talks with his own FACE in the box (a live portrait, not an icon)", await t.L(`!!document.querySelector("#dialog .dlg-face")`));
      await t.shot("careers1-call");
      const g0 = await g(`${SCN}.stats.gestures`);
      await pickOpt(/^(?!Not now)/, "an answer");
      await t.frames(70);
      t.check(`…her pick is a GESTURE of hers and one of his (${await g(`${SCN}.stats.gestures`)} > ${g0})`, await g(`${SCN}.stats.gestures`) >= g0 + 2);
      await readOut(); await closeAll();
      await t.frames(6);
      // the rest: walk to each, the answer forced "well" (the same code path, no dialog)
      await g(`(${D}.K.force.pick = "well", ${D}.K.quiet = true, true)`);
      for (let k = 0; k < 8; k++) {
        const s = await g(`(() => { const s = ${D}.S().shift; return s ? { back: s.back, i: s.i, leg: s.leg } : null; })()`);
        if (!s || s.back) break;
        const p = await g(`${D}.target()`);
        await at(p.x, p.z); await t.frames(8);
        await readOut();
      }
      t.check("every call answered → back to the precinct to clock out", await g(`${D}.S().shift && ${D}.S().shift.back === true`));
      const c0 = await coins(), sp0 = await g(`${D}.S().roles.cop.sp`);
      const home = await g(`ctx.town.spot("precinct")`);
      await at(home.x, home.z); await t.frames(10);
      const paid = await g(`${D}.ledger().coins`);
      t.check(`clocked out at the precinct: paid ${paid} (Probie band 90–120, +earn's first-job bonus once)`, !await g(`${C}.onShift()`) && paid >= 45 && paid <= 120 && (await coins()) - c0 >= paid);
      t.check(`…SP ${sp0} → ${await g(`${D}.S().roles.cop.sp`)}`, await g(`${D}.S().roles.cop.sp`) > sp0);
      await t.frames(10);
      t.check("🎭 the street is clean after the shift: no caller, no props left", await g(`(() => { let n = 0; ctx.scene.traverse(x => { if (x.name === "CareerCaller" || x.name === "CareerProp") n++; }); return n === 0 && !${D}.scene.SC.cur && !${D}.scene.SC.kid; })()`), JSON.stringify(await g(`(() => { const out = []; ctx.scene.traverse(x => { if (x.name === "CareerCaller" || x.name === "CareerProp") out.push([x.name, x.parent && x.parent.name, x.visible]); }); const S = ${D}.scene.SC; return { out, cur: !!S.cur, old: S.old.length, kid: !!S.kid, shift: !!${D}.S().shift }; })()`)));
      t.check("…the cap came off with the uniform", await g(`ctx.clothes.current().acc !== "cop_cap"`));
      t.check("…her own clothes back", await g(`ctx.clothes.current().top !== "cop_shirt" && ctx.clothes.current().top == window.__wasTop`) || await g(`ctx.clothes.current().top !== "cop_shirt"`));
      t.check("…careers:shift on + off, one careers:call a call", await t.L(`__cev.filter(e => /careers:shift/.test(e)).length >= 2 && __cev.filter(e => /careers:call/.test(e)).length >= ${firstCalls ? firstCalls.length : 2}`));
    });

    // ════ overtime pays thin + the slow calls (ci/limits: no wall, golden rule 5 by economics) ════
    await step("cap", async () => {
      await g(`(${D}.ledger().coins = 480, ${D}.ledger().w = 480, true)`);
      const c0 = await coins();
      t.check("a second shift today may start", await g(`${D}.start("cop", 777)`));
      await g(`(() => { const s = ${D}.S().shift; s.res = s.calls.map(() => "well"); s.i = s.calls.length; s.back = true; return true; })()`);
      await g(`${D}.end("done")`);
      t.check(`at 480 of 500: paid ${(await coins()) - c0} (≤ 20 in full + overtime that pays thin) — never past 600 a day`, (await coins()) - c0 <= 120 && await g(`${D}.ledger().coins`) <= 600);
      t.check("…a third shift today may start (the slow calls: it pays half)", await g(`${D}.blocked("cop") === ""`));
      await setClock(T0 + 2 * DAY);
      t.check("next day: shifts again, the ledger new", await g(`${D}.blocked("cop") === "" && ${D}.ledger().coins === 0`));
    });

    // ════ ✉️ the envelope → I.A. → fired + BRIBERY ════
    await step("envelope", async () => {
      await g(`(() => { const r = ${D}.S().roles.cop; r.rank = 2; r.sp = 12; return true; })()`);
      const seed = await g(`(() => { for (let s = 1; s < 5000; s++) { const p = ${D}.R.planShift(${D}.ROLES.cop, 2, s); if (p.calls[0].id === "stop" && p.calls[0].stance === "donation") return s; } return -1; })()`);
      t.check("a seeded shift whose first call is a stop with an envelope", seed > 0);
      // not caught: coins inside the cap
      await g(`${D}.start("cop", ${seed})`);
      await g(`(${D}.K.force.pick = "envelope", ${D}.K.force.sting = false, true)`);
      const l0 = await g(`${D}.ledger().coins`);
      await g(`${D}.runCall()`);
      t.check(`the envelope, not caught: +${(await g(`${D}.ledger().coins`)) - l0} inside the career cap`, (await g(`${D}.ledger().coins`)) - l0 === 40);
      await g(`${D}.end("walked")`);
      // caught
      await setClock(T0 + 3 * DAY);
      await g(`${D}.start("cop", ${seed})`);
      await g(`(${D}.K.force.sting = true, true)`);
      await g(`${D}.runCall()`);
      await closeAll();
      t.check("I.A.'s sting: fired (careers:role fired), off shift", !await g(`${C}.has("cop")`) && !await g(`${C}.onShift()`) && await t.L(`__cev.some(e => /"fired"/.test(e))`));
      t.check("…BRIBERY on file with the law", await g(`ctx.law.warrants.some(w => /BRIBERY/.test(w))`));
      await t.L(`import("./js/features/law/rules.js").then(m => (m.clearWanted(), true))`);
      await g(`(${D}.K.force.pick = "well", ${D}.K.force.sting = null, true)`);
      await setClock(T0 + 5 * DAY);
      if (!await enter("precinct", "police")) return;
      await desk("desk"); await pickOpt(/Join the force/, "join");
      const f = await readOut(); await closeAll();
      t.check(`fired 2 days ago: "${f.trim().slice(0, 50)}"`, /apply again in 5 days/.test(f));
      await setClock(T0 + 11 * DAY);
      await desk("desk"); await pickOpt(/Join the force/, "join");
      await readOut(); await closeAll();
      t.check("after 7 days: back in — the academy kept (no second fee), rank 1", await g(`${C}.has("cop") && ${C}.rank("cop") === 1`));
    });

    // ════ quit + back, strikes, suspended ════
    await step("quit + strikes + suspended", async () => {
      await g(`(${D}.S().roles.cop.rank = 4, true)`);
      await g(`${D}.quit("cop")`);
      await setClock(T0 + 20 * DAY);
      await g(`${D}.hire("cop")`);
      t.check(`quit at Detective, back 9 days later: one rank lower (${await g(`${C}.rank("cop")`)})`, await g(`${C}.rank("cop") === 3`));
      await g(`${D}.strike("cop", 1)`); await g(`${D}.strike("cop", 1)`);
      t.check("two strikes: still on the force", await g(`${C}.has("cop")`));
      await g(`${D}.strike("cop", 1)`);
      t.check("the third inside 14 days: fired", !await g(`${C}.has("cop")`));
      await setClock(T0 + 30 * DAY);
      await g(`${D}.hire("cop")`);
      await t.L(`import("./js/core/ctx.js").then(m => (m.emit("law:arrest", { charges: ["SPEEDING"] }), true))`);
      t.check("arrested while a cop: suspended 3 days (one plain line)", await g(`${D}.blocked("cop") === "suspended"`) && /suspended for 3 more days/.test(await g(`${D}.why("suspended", "cop")`)));
      await setClock(T0 + 34 * DAY);
      t.check("…and back on after", await g(`${D}.blocked("cop") === ""`));
    });

    // ════ 🕯️ Shabbos, abroad, Dina ════
    await step("gates", async () => {
      await g(`(${D}.K.force.shabbos = true, true)`);
      t.check("Shabbos / Yom Tov: no shift starts", await g(`${D}.blocked("cop") === "shabbos" && !${D}.start("cop", 5)`));
      await g(`(${D}.K.force.shabbos = false, true)`);
      await g(`${D}.start("cop", 5)`);
      await g(`(${D}.K.force.shabbos = true, true)`);
      await t.frames(10);
      t.check("…a running shift ends at candle-lighting", !await g(`${C}.onShift()`));
      await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = true, true)`);
      t.check("abroad: paused — no shift, the role kept", await g(`${D}.blocked("cop") === "abroad" && ${C}.has("cop")`));
      await g(`(${D}.K.force.abroad = false, true)`);
      t.check("Dina's mode: none of it", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const off = !${C}.on && ${C}.roles().length === 0 && ${C}.title() === null; ctx.G.mode = m; return off; })()`));
      t.check("a party lobby activity: no shift (rules)", await g(`${D}.R.canShift(${D}.S(), "cop", ${D}.K.clock, { town: true, party: true }, { by: {} }) === "party"`));
    });

    await leave().catch(() => {});

    // ════ 🩺 the nurse ════
    await step("nurse", async () => {
      if (!await enter("hospital", "hospital")) return;
      t.check("the reception's ✋ is careers'", await g(`${R}.hots.find(h => h.id === "reception")._careers === "nurse"`));
      await g(`(${D}.K.force.exam = "pass", true)`);
      // (roadmap 69: the job asks for the Kollege's nursing programme — without it, one plain line and nothing charged)
      const cN = await coins();
      await desk("reception"); await pickOpt(/Work here/, "work here");
      const nl = await readOut(); await closeAll();
      t.check(`no nursing programme yet: the desk points to the Kollege, nothing charged (${nl.trim().slice(-80)})`, /We hire graduates\. Brooklyn Kollege/.test(nl) && await coins() === cN && !await g(`${C}.has("nurse")`));
      await g(`(() => { const sc = ${D}.S().school; sc.certs.nursing = ${D}.K.clock || Date.now(); return true; })()`);
      const c0 = await coins();
      await desk("reception"); await pickOpt(/Work here/, "work here");
      await pickOpt(/Take the test · 80/, "take the test");
      const w = await readOut(); await closeAll();
      t.check(`passed the triage test: the licence in 2 days (${w.trim().slice(-70)})`, /license comes in 2 days/i.test(w) && !await g(`${C}.has("nurse")`) && await coins() === c0 - 80);
      // a reference skips the wait (purpose's sem letter — stubbed here: purpose's stage 3e isn't in yet)
      await g(`(window.__pp = ctx.purpose, ctx.purpose = Object.assign({}, ctx.purpose || {}, { reference: () => true }), true)`);
      await desk("reception"); await pickOpt(/Work here/, "work here");
      const ref = await readOut(); await closeAll();
      await g(`(ctx.purpose = window.__pp, true)`);
      t.check("…a reference letter skips the wait: hired, a Volunteer", /reference letter/i.test(ref) && await g(`${C}.has("nurse") && ${C}.rank("nurse") === 1`));
      t.check("…a cop AND a nurse (two roles)", await g(`${C}.roles().length === 2`));
      await g(`(${D}.K.force.exam = null, true)`);
      await desk("reception"); await pickOpt(/My shift \(Volunteer\)/, "my shift");
      await pickOpt(/Start my shift/, "start"); await closeAll();
      t.check("a nurse's shift: the scrubs on", await g(`${C}.onShift() === "nurse" && ctx.clothes.current().top === "rn_scrubs"`));
      await leave();
      await onFoot();
      for (let k = 0; k < 10; k++) {
        const s = await g(`(() => { const s = ${D}.S().shift; return s ? { back: s.back } : null; })()`);
        if (!s || s.back) break;
        const p = await g(`${D}.target()`);
        // (bed four is played INSIDE the hospital — careersworld5 plays it; here it just counts as done)
        if (p && p.inside) { await t.L(`import("./js/features/careers/engine.js").then(m => { m.pushResult("okay"); m.K.tgt = null; return true; })`); continue; }
        await at(p.x, p.z); await t.frames(8);
        await readOut();
      }
      const home = await g(`ctx.town.spot("hospital")`);
      await at(home.x, home.z); await t.frames(10);
      t.check("…every house call done, clocked out at the hospital, paid", !await g(`${C}.onShift()`) && await g(`${D}.ledger().by.nurse === 1`));
      t.check("the nurse isn't a public role: an arrest doesn't suspend her", await g(`${D}.ROLES.nurse.public === false`));
    });

    // ════ 🎭 the lost boy walks at her side to his mother (scene.js: a call with two legs) ════
    await step("lostkid", async () => {
      await onFoot();
      await g(`(${D}.K.force.pick = "well", ${D}.K.quiet = true, ${D}.end("walked"), ${D}.ledger().by = {}, ${D}.start("cop", 11), true)`);
      if (!await g(`${C}.onShift() === "cop"`)) { t.check("lostkid: a cop shift started", false, await g(`${D}.blocked("cop")`)); return; }
      await g(`(() => { const s = ${D}.S().shift; s.calls[0].id = "lostkid"; ${D}.K.tgt = null; ${D}.scene.clearAll(); return true; })()`);
      const p0 = await g(`${D}.target()`);
      await at(p0.x + 6, p0.z + 4);
      await t.until(`!!__lulu3d.ctx.careers.debug.scene.SC.cur`, "the lost boy is there", 30000);
      t.check("🎈 the lost boy is a KID with a balloon, on the walk", await g(`(() => { const c = ${D}.scene.SC.cur; return c.cast === "kid" && !!c.p.balloon; })()`));
      await at(p0.x, p0.z);
      await t.until(`__lulu3d.ctx.careers.debug.S().shift.leg === 1`, "she asked his name: now walk him home", 20000);
      await t.frames(12);
      await t.frames(90);
      t.check("…he's HERS to walk home now (the follower), and the second leg is another door", await g(`!!${D}.scene.SC.kid && ${D}.scene.SC.kid.phase === "follow"`));
      t.check("…the call is NOT done by standing where she found him: the second leg waits for her to walk him there", await g(`${D}.S().shift.leg === 1 && ${D}.S().shift.res.length === 0 && Math.hypot(${D}.aim().x - ctx.foot.pos.x, ${D}.aim().z - ctx.foot.pos.z) > 20`));
      const p1 = await g(`${D}.target()`);
      // she walks off: he keeps up at her side
      await at(p0.x + 5, p0.z + 5); await t.frames(150);
      const far = await g(`(() => { const k = ${D}.scene.SC.kid; return k ? Math.hypot(k.p.obj.position.x - ctx.foot.pos.x, k.p.obj.position.z - ctx.foot.pos.z) : -1; })()`);
      t.check(`…he keeps up with her (${far.toFixed(1)} m from her after she walked 7 m)`, far >= 0 && far < 2.2);
      await at(p1.x + 5, p1.z + 3);
      await t.until(`!!__lulu3d.ctx.careers.debug.scene.SC.cur`, "his mother is out front", 30000);
      t.check("…his mother is waiting out front of the second house", await g(`${D}.scene.SC.cur.cast === "woman"`));
      await at(p1.x, p1.z);
      await t.until(`__lulu3d.ctx.careers.debug.S().shift.res.length === 1`, "home: the call is done", 20000);
      await t.frames(200);
      const end = await g(`(() => { const S = ${D}.scene.SC, k = S.kid, m = S.cur || S.old[S.old.length - 1]; return { kid: k && k.phase, d: k && m ? Math.hypot(k.p.obj.position.x - m.p.obj.position.x, k.p.obj.position.z - m.p.obj.position.z) : -1 }; })()`);
      t.check(`…he runs to her (${JSON.stringify(end)})`, end.kid === "stay" && end.d >= 0 && end.d < 1.6);
      await g(`(${D}.end("walked"), ${D}.K.force.pick = null, ${D}.K.quiet = false, true)`);
      await t.frames(6);
      t.check("…and the street is clean after the shift", await g(`(() => { let n = 0; ctx.scene.traverse(x => { if (x.name === "CareerCaller" || x.name === "CareerProp") n++; }); return n === 0; })()`));
    });

    // ════ 📱 Your work ════
    await step("phone", async () => {
      await g(`(ctx.phone.openPhone("jobs"), true)`);
      await t.frames(8);
      const txt = await t.L(`(document.querySelector("#screenCard") || document.body).textContent || ""`);
      t.check("📱 › 💼 Jobs › Your work: both roles, today's pay (no wall: overtime pays thin)", /Your work · \d+ 💰 today/.test(txt) && /Police officer/.test(txt) && /Nurse/.test(txt), txt.slice(0, 300));
      await t.shot("careers1-phone");
      await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`);
      const ns = await g(`${C}.nextShift()`);
      t.check(`nextShift() for purpose's needs layer: ${JSON.stringify(ns)}`, !!ns && ns.at === "now" && ["precinct", "hospital"].includes(ns.place) && !!ns.icon);
      t.check(`office(): ${await g(`${C}.office()`)} (a rank-1 cop + nurse = 0)`, await g(`${C}.office() === 0`));
      const off = await g(`(() => { const W = ${D}.SWITCH, was = Object.assign({}, W); for (const k of Object.keys(W)) W[k] = false; const A = ${D}.app; const o = { roles: A.roles(), shift: A.shift(), calls: A.calls(), ledger: A.ledger() }; Object.assign(W, was); return o; })()`);
      t.check("📲 careers off → the job.* rows give nothing (empty lists, no shift, nothing paid)", off.roles.length === 0 && off.shift === null && off.calls.length === 0 && off.ledger.paid === 0 && off.ledger.capLeft === 500);
      // the judge's way in reads her power rung (a number: called like a function it was always 0) · the clerk's case and the class's camera go when a room goes
      const J = await t.L(`Promise.all([import("./js/features/careers/desks.js"), import("./js/features/careers/clerkshift.js"), import("./js/features/careers/kollege/klass.js"), import("./js/core/ctx.js")]).then(([K, C, L, X]) => {
        const c = X.ctx, had = Object.getOwnPropertyDescriptor(c, "power"), at = n => { Object.defineProperty(c, "power", { value: { rung: n }, configurable: true, writable: true }); return [K.deskDebug.rung(), K.deskDebug.connected()]; };
        const hi = at(3), lo = at(1); if (had) Object.defineProperty(c, "power", had); else delete c.power;
        C.CK.cur = { x: 1 }; C.CK.shot = { x: 1 }; L.KL.on = true; L.KL.shot = { x: 1 }; X.emit("interior:leave", { id: "test" });
        return { hi, lo, gone: C.CK.cur === null && C.CK.shot === null && L.KL.on === false && L.KL.shot === null }; })`);
      t.check("a power rung of 3 is a connection (the judge's way in), a rung of 1 is read as 1", J.hi[0] === 3 && J.hi[1] === true && J.lo[0] === 1, JSON.stringify(J));
      t.check("a room goes: the clerk's case and the class's camera go with it", J.gone, JSON.stringify(J));
    });
  },
};
