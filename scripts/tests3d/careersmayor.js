// 🗳️ CAREERS STAGE 4 — RUNNING FOR MAYOR, part 1 (features/careers/election.js + roles/mayor.js; plan §6.7):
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
  name: "careersmayor",
  fast: !SHOTS || !!process.env.SHOTS_FAST,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,cityhall,careers,careersmayor,atmos,power,react",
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

    await step("the switch off: no row", async () => {
      await g(`(${D}.SWITCH.mayor = false, true)`);
      const o = await permits();
      t.check(`switch off → no election row at Permits (${JSON.stringify(o)})`, !o.some(x => /mayor|petition/i.test(x)));
      await away();
      await g(`(${D}.SWITCH.mayor = true, true)`);
    });

    await step("refusals", async () => {
      const o = await permits();
      t.check(`rule 13: Permits ASKS — "Run for mayor" among its own (${JSON.stringify(o)})`, o.some(x => /Run for mayor/.test(x)) && o.some(x => /Something else|Just chatting/.test(x)) && o.length >= 3);
      await shots("window");
      await away();
      const c0 = await coins();
      // golden rule 14: no invisible gate — a nobody, a new player, a warrant, a fresh conviction all get the petition
      for (const knob of ["rung = 0", "played = 0", "warrant = true", "convDays = 1"]) {
        await g(`(${EL}.EL.force.rung = 3, ${EL}.EL.force.played = 30, ${EL}.EL.force.warrant = false, ${EL}.EL.force.convDays = 99, ${EL}.EL.force.${knob}, true)`);
        await permits(); await pickOpt(/Run for mayor/);
        const o2 = await opts();
        t.check(`${knob} → no refusal: Form C-1 is offered (${JSON.stringify(o2)})`, o2.some(x => /Take the petition/.test(x)));
        await away();
      }
      // the town charter's two-term limit is the one line the window says
      await g(`(${D}.S().civic.office = { town: "midwood", term: 25, from: 0, to: 0, inRow: 2, lastTerm: 25 }, true)`);
      await permits(); await pickOpt(/Run for mayor/);
      const r0 = await advance(); const line = (r0 && r0.txt) || await said(); await drain();
      t.check(`two terms in a row → the charter, in one line (${line.slice(0, 60)})`, /Two terms/.test(line) && !await g(`${C}.has("candidate")`));
      await away();
      await g(`(${D}.S().civic.office = null, true)`);
      t.check("nothing charged for asking", await coins() === c0);
      await g(`(${EL}.EL.force.rung = 3, ${EL}.EL.force.played = 30, ${EL}.EL.force.warrant = false, ${EL}.EL.force.convDays = 99, true)`);
    });

    await step("the petition", async () => {
      await permits(); await pickOpt(/Run for mayor/);
      const o = await opts();
      t.check(`Mr. Stempler: Form C-1, the signatures, the fee (${JSON.stringify(o)})`, o.some(x => /Take the petition/.test(x)));
      await pickOpt(/Take the petition/);
      const o2 = await opts();
      t.check("a 🗳️ candidate, Petitioning: the rosette + clipboard is a drawn acc piece", await g(`${C}.has("candidate") && ${C}.rank("candidate") === 1 && ctx.clothes.owns("mc_sash") && ctx.clothes.pieces.find(p => p.id === "mc_sash").shape === "career_candidate"`));
      t.check(`…and she can start knocking now (${JSON.stringify(o2)})`, o2.some(x => /Start knocking/.test(x)));
      await pickOpt(/Start knocking/);
      await drain();
      t.check("a petition round: the rosette on, 3–4 doors, only doors to sign", await g(`(() => { const sh = ${D}.S().shift; return !!sh && sh.role === "candidate" && sh.calls.length >= 3 && sh.calls.every(c => /^sign_/.test(c.id)) && ctx.clothes.current().acc === "mc_sash"; })()`));
    });
    await leaveHall();

    await step("knock on doors", async () => {
      await t.frames(20);
      // walk to the first door (the engine's target; the scene stages a resident there)
      const tg = await g(`(() => { const t = ${D}.target(); return t && { x: t.x, z: t.z, door: t.door }; })()`);
      t.check(`the round points at a real door (${JSON.stringify(tg)})`, !!tg && !!tg.door);
      const dp = tg && await doorAt(tg.door);
      if (dp) { await place(dp.x + dp.nx * 6, dp.z + dp.nz * 6, -dp.nx, -dp.nz); await t.frames(40); }
      await shots("door", 30);            // (walking up: the resident out front, waving her over)
      // (before the pictures: with --shots — CI — the first door is pitched for the picture, and on its own dice it could say
      //  no: a three-door round then had two signatures)
      const n0 = await g(`${D}.S().civic.sigs.length`);
      await g(`(${D}.K.force.pick = "well", ${EL}.EL.force.signs = true, true)`);
      if (SHOTS && dp) {                   // (at the door: the pitch, the resident's face in the box)
        await place(dp.x + dp.nx * 1.2, dp.z + dp.nz * 1.2, -dp.nx, -dp.nz);
        await t.until(`__lulu3d.ctx.dialogOpen`, "the resident asks", 8000);
        await opts(); await shots("pitch", 10);
        await pickOpt(/One signature/); await drain(10);
      }
      await g(`(${D}.K.quiet = true, ${D}.K.force.pick = "well", ${EL}.EL.force.signs = true, true)`);
      for (let i = 0; i < 6 && await g(`!!${D}.S().shift && !${D}.S().shift.back`); i++) {
        const t2 = await g(`(() => { const t = ${D}.target(); return t && t.door ? t.door : null; })()`);
        const d2 = t2 && await doorAt(t2);
        if (d2) await place(d2.x + d2.nx * 1.2, d2.z + d2.nz * 1.2, -d2.nx, -d2.nz);
        await t.until(`(() => { const sh = __lulu3d.ctx.careers.debug.S().shift; return !sh || sh.back || sh.i > ${i}; })()`, "the call runs", 8000);
        await t.frames(6);
      }
      const s = await g(`JSON.parse(JSON.stringify(${D}.S().civic.sigs))`);
      t.check(`each "well" door signs, once (${n0} → ${s.length}: ${s.join(", ").slice(0, 120)})`, s.length >= 3 && new Set(s).size === s.length && s.every(x => /^midwood:/.test(x)));
      t.check("a door that signed is never asked again this term", await g(`${D}.ROLES.candidate.skipDoor(${JSON.stringify(s[0] || "")}) === true`));
      await g(`(${D}.end("done"), true)`);
      await t.frames(10);
      t.check("the round ends, nothing paid (a campaign is sinks only), her own clothes back", await g(`!${D}.S().shift`) && await g(`${C}.paidToday() === 0`));
      // a "bad" door: no signature
      await g(`(${D}.start("candidate", 4242), true)`); await t.frames(4);
      await g(`(${D}.K.force.pick = "bad", ${D}.runCall(), true)`); await t.frames(8);
      t.check("a rude pitch: no signature", await g(`${D}.S().civic.sigs.length`) === s.length);
      await g(`(${D}.end("walked"), ${D}.K.force.pick = null, ${D}.K.quiet = false, true)`);
    });

    await step("file the form", async () => {
      // (the rest of the signatures, as a few more rounds would bring)
      await g(`(() => { const c = ${D}.S().civic; for (let i = 0; c.sigs.length < 16; i++) c.sigs.push("midwood:t" + i); return true; })()`);
      if (!await enterHall()) return;
      const o = await permits();
      t.check(`Permits offers her petition with the count (${JSON.stringify(o)})`, o.some(x => /My petition \(16\/16\)/.test(x)));
      await pickOpt(/My petition/);
      await pickOpt(/File the form/);
      const sl = await opts();
      t.check(`a slogan from the table: three to pick + others (${JSON.stringify(sl)})`, sl.filter(x => /^🪧/.test(x)).length === 3 && sl.some(x => /Some others/.test(x)));
      await shots("slogan");
      const c0 = await coins();
      const picked = await pickOpt(/^🪧/);
      await drain();
      const f = await g(`JSON.parse(JSON.stringify(${D}.S().civic.filed))`);
      t.check(`filed: on the ballot (rank 2), the fee spent (${c0} → ${await coins()}), her slogan kept (${picked})`, !!f && f.paid && f.term === 25 && f.town === "midwood" && await g(`${C}.rank("candidate") === 2`) && c0 - await coins() === 1000 && picked.includes(await g(`${EL}.SLOGANS[${D}.S().civic.filed.slogan]`)));
      const o2 = await permits();
      t.check(`filed → no more filing row this term (${JSON.stringify(o2)})`, !o2.some(x => /petition|Run for mayor/.test(x)));
      await away();
    });

    await step("filing closes", async () => {
      await at(5);
      const o = await permits();
      t.check(`the campaign: Permits has "My campaign" for her (${JSON.stringify(o)})`, o.some(x => /My campaign/.test(x)));
      await pickOpt(/My campaign/);
      const o2 = await opts();
      t.check(`…knock on doors · a poster · book the rally (${JSON.stringify(o2)})`, o2.some(x => /Knock on doors/.test(x)) && o2.some(x => /poster · 50/.test(x)) && o2.some(x => /rally · 200/.test(x)));
      await away();
      // somebody who never filed: no election row in the campaign; a stale petition falls away
      const snap = await g(`JSON.stringify(${D}.S().civic)`);
      await g(`(() => { const c = ${D}.S().civic; c.filed = null; ${D}.S().roles.candidate.rank = 1; return true; })()`);
      await g(`(${EL}.sync(), true)`); await t.frames(4);
      t.check("a petition that never made the ballot falls away when filing closes", await g(`!${C}.has("candidate")`));
      const o3 = await permits();
      t.check(`…and Permits has no election row in the campaign for her (${JSON.stringify(o3)})`, !o3.some(x => /mayor|petition|campaign/i.test(x)));
      await away();
      await g(`(Object.assign(${D}.S().civic, ${snap}), true)`);
    });
  },
};
