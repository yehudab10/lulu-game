// Law: hidden speed trap → pursuit (real cruisers, light bars) → escape;
// a second chase → BUSTED → the pull-over choice → arrest cinematic → booking
// → the cell (lawyer menu, lockpick jailbreak) → fugitive run (stars, K9,
// missile, chopper) → refresh keeps the fugitive lockup → arrest → court
// (plea bargain) → back on the road; jail verdict → serving time → walk out;
// a wreck caused by a cop is claimed by law; pepper-spraying a cop = a 3★ chase (never an automatic arrest).
const D = `ctx.law._dbg`;
module.exports = {
  name: "law",
  query: "&enable=law",
  save2d: { totalCoins: 3000, convictions: 0, offenses: 0, escapes: 0, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const st = () => t.game(`ctx.state`);

    /** Out of a building features/places put her in (the courthouse lobby / out of the precinct's door): a room is left by
     *  its own door (as she'd walk out), then on her feet → back in a car for the rest of the test. → she got out */
    const toRoad = async label => {
      await t.until(`!["lawExit", "lawCourt", "lawJail"].includes(__lulu3d.state)`, `${label}: the scene ends`, 120000);
      if (await st() === "interior") { await t.game(`(window.__interiors && window.__interiors.room && window.__interiors.room.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, `${label}: out of the room's door`, 30000); }
      const ok = ["footRun", "playing", "intro"].includes(await st());
      if (await st() === "footRun") await t.game(`(ctx.foot.end("test"), L3.setState("playing"), true)`);
      return ok;
    };    const log = ev => t.game(`${D}.log.filter(e => e.ev === ${JSON.stringify(ev)})`);
    const save2d = () => t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}")`);
    // advance any open dialogue: ✕ through lines, pick `choice(text)` when options show
    async function talk(untilCode, label, pickRe = null, max = 160) {
      for (let i = 0; i < max; i++) {
        if (await t.game(untilCode)) return true;
        const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
        if (opts.length && pickRe) {
          const idx = opts.findIndex(o => pickRe.test(o));
          if (idx >= 0) { await t.L(`(o => o && o.click())(document.querySelectorAll("#dialog .opt")[${idx}])`); await t.frames(3); continue; }
        }
        await t.tap(0);
      }
      t.check(label, false, "never reached: " + untilCode + " · state " + await st());
      return false;
    }
    // tap ✕ through the (skippable) arrest → precinct → booking cutscenes until the cell menu is up
    const CELL = `__lulu3d.ctx.law._dbg.jail() && __lulu3d.ctx.law._dbg.jail().phase === "cell" && !!document.querySelector("#lawEsc")`;
    const toCell = label => talk(CELL, label, null, 500);
    const placeFast = (ds = 0, v = 38) => t.game(`(() => { const r = ctx.world.road, s = ctx.car.s + ${ds}, p = r.point(s, 1.75, {});
        ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.vx = Math.sin(p.h) * ${v}; ctx.car.vz = Math.cos(p.h) * ${v}; return s; })()`);

    t.check("ctx.law service is provided", await t.game(`!!ctx.law && typeof ctx.law.startChase === "function" && typeof ctx.law.arrest === "function"`));
    t.check("built-in speed traps are replaced", await t.game(`ctx.world.config.speedTraps === false`));

    // ── a hidden speed trap: the first time she speeds past, a WARNING (petty heat builds slowly) ──
    await t.game(`L3.startRun({ mode: "cruise" })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await t.game(`(ctx.traffic.config.enabled = false, ctx.traffic.clear())`);
    await t.game(`${D}.spawnTrap(70, 1)`);
    await t.frames(4);
    await t.shot("trap-hidden");
    await t.hold(7, 1);
    await placeFast(0, 38);                      // ~85 mph: over the limit, not reckless (no nitro, < 92)
    await t.until(`__lulu3d.ctx.law.suspicion > 0 || __lulu3d.ctx.law.chasing`, "speeding past the hidden cop: clocked", 60000);
    t.check("first time past a speed trap = a ⚠️ WARNING, no chase", await t.game(`ctx.law.suspicion > 0 && !ctx.law.chasing`), String(await t.game(`ctx.law.suspicion`)));
    t.check("no cop:chase yet (just the warning)", (await log("cop:chase")).length === 0);
    await t.frames(6);
    t.check("the HUD shows ⚠️ WARNING + the cooling-off meter", await t.L(`/WARNING/.test((document.querySelector(".law-wanted") || {}).textContent || "") && /COOLING/.test(document.querySelector(".law-wanted").textContent)`));
    await t.shot("trap-warning");
    // …she keeps speeding (the warning doesn't drain) and the next trap pulls out after her
    await t.game(`${D}.spawnTrap(70, 1)`);
    await placeFast(0, 38);
    await t.until(`__lulu3d.ctx.law.chasing`, "speeding past a second trap while warned starts a chase", 60000);
    t.check("speeding past a second trap while warned starts a chase", await t.game(`ctx.law.chasing`));
    t.check("cop:chase {active:true} is emitted", (await log("cop:chase")).some(e => e.active));
    t.check("a real cruiser is chasing", await t.game(`${D}.L.units.some(u => u.mode === "chase" && u.car && u.car.ai)`));
    await t.frames(40);
    t.check("the light bar flashes", await t.game(`${D}.L.units.some(u => u.rig && u.rig.on)`));
    await t.shot("chase");

    // ── escape: get far from every cruiser ──
    await t.game(`${D}.L.units.forEach(u => { if (u.car) { u.car.x -= Math.sin(u.car.h) * 300; u.car.z -= Math.cos(u.car.h) * 300; u.car.speed = 0; } })`);
    await t.until(`!__lulu3d.ctx.law.chasing`, "outrunning the cops ends the chase", 60000);
    const ended = (await log("cop:chase")).filter(e => e.active === false);
    t.check("escape → cop:chase {active:false, result:'escaped'}", ended.some(e => e.result === "escaped"), JSON.stringify(ended.slice(-1)));
    t.check("escaping emits the 2D 'escapes2' stat", (await log("stat")).some(e => e.id === "escapes2"));
    await t.hold(7, 0);

    // ════ HEAT: warnings drain, call-ins come looking, hiding / exits / a new look shake them ════
    const hud = () => t.L(`(document.querySelector(".law-wanted") || {}).textContent || ""`);
    const unitsBack = (m = 260) => t.game(`${D}.L.units.forEach(u => { if (u.car && u.mode === "chase") { u.car.x -= Math.sin(u.car.h) * ${m}; u.car.z -= Math.cos(u.car.h) * ${m}; u.car.s -= ${m}; u.car.speed = 0; } })`);
    const hideOffRoad = (d = 14) => t.game(`(() => { const r = ctx.world.road, s = ctx.car.s, p = r.point(s, ${d}, {});
        ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = ${d}; ctx.car.vx = 0; ctx.car.vz = 0; return true; })()`);
    const pace = (behind = 12) => t.game(`(() => { const u = ${D}.spawnPatrol({ fast: true, oncoming: false });
        u.car.free = true; u.car.ai = (dt, c) => { const p = ctx.car.pos, h = ctx.car.h; c.x = p.x - Math.sin(h) * ${behind}; c.z = p.z - Math.cos(h) * ${behind}; c.h = h; c.s = ctx.car.s - ${behind}; c.speed = ctx.car.speed; };
        window.__pacer = u; return true; })()`);
    const dropPacer = () => t.game(`(window.__pacer && window.__pacer.car && ctx.traffic.remove(window.__pacer.car), true)`);
    const gameWait = async (sec, label) => { const t0 = await t.game(`ctx.time`); await t.until(`__lulu3d.ctx.time > ${t0 + sec}`, label, 120000); };
    // (no random traps / patrols / dispatch complaints while we stage these)
    await t.game(`(Object.assign(ctx.law.config, { traps: false, patrols: false, apb: false }), ctx.traffic.clear(), true)`);

    // ── a warning drains while she drives clean ──
    await placeFast(0, 18);
    await t.game(`(${D}.L.grace = 0, ${D}.L.sus = 0.12, true)`);
    await t.until(`__lulu3d.ctx.law.suspicion === 0`, "a warning drains while she drives clean", 60000);
    t.check("a warning drains while she drives clean (no chase)", await t.game(`ctx.law.suspicion === 0 && !ctx.law.chasing`));

    // ── a call-in (a witness phoned it in): no chase yet — a cruiser comes LOOKING, later ──
    await t.game(`ctx.law.callIn("GRAND THEFT AUTO", { msg: "📞 TEST: SOMEONE CALLED IT IN", delay: 1.5 })`);
    t.check("a call-in: 📞 REPORTED, nobody on her tail yet", await t.game(`ctx.law.reported && !ctx.law.chasing && ctx.law.wanted === 0`));
    await t.frames(4);
    t.check("the HUD says 📞 REPORTED", /REPORTED/.test(await hud()), await hud());
    await t.shot("bolo-reported");
    await t.until(`__lulu3d.ctx.law._dbg.L.bolo && __lulu3d.ctx.law._dbg.L.bolo.phase === "looking"`, "…after the delay a cruiser comes looking", 60000);
    t.check("…unlit, and well back (not on her bumper)", await t.game(`(() => { const u = ${D}.L.bolo.unit, c = ctx.car.pos; return !!u && !u.siren && Math.hypot(u.car.x - c.x, u.car.z - c.z) > 120; })()`));
    await t.frames(4);
    t.check("the HUD says 🚓 LOOKING FOR YOU", /LOOKING FOR YOU/.test(await hud()), await hud());
    await t.shot("bolo-looking");
    // it gets a good look at the car → the chase is on
    await t.game(`(() => { const u = ${D}.L.bolo.unit, c = ctx.car; Object.assign(u.car, { x: c.pos.x - Math.sin(c.h) * 16, z: c.pos.z - Math.cos(c.h) * 16, h: c.h, s: c.s - 16, speed: c.speed }); })()`);
    await t.until(`__lulu3d.ctx.law.chasing`, "…it gets a good look: a chase", 30000);
    t.check("the searching cruiser found her → a chase for the reported charge", await t.game(`ctx.law.chasing && ${D}.L.chase.reason === "GRAND THEFT AUTO" && !ctx.law.reported`));

    // ── shake it by HIDING: out of sight, pull well off the road and stop — they drive right past ──
    await unitsBack(260);
    await hideOffRoad(14);
    await t.until(`__lulu3d.ctx.law.hiding`, "pulled off & stopped out of sight: HIDING", 30000);
    t.check("pulled off & stopped out of sight: ctx.law.hiding", await t.game(`ctx.law.hiding === "verge"`), String(await t.game(`ctx.law.hiding`)));
    await t.frames(4);
    t.check("the HUD says 🤫 HIDING… (stars flash)", /HIDING/.test(await hud()) && await t.L(`!!document.querySelector(".law-wanted .stars.search")`), await hud());
    await t.shot("hiding");
    const h0 = await t.game(`ctx.time`);
    await t.until(`!__lulu3d.ctx.law.chasing`, "hiding loses them", 60000);
    const took = (await t.game(`ctx.time`)) - h0;
    t.check("hiding loses them fast (1★: ≤ 6 s, about half the open-road search)", (await log("cop:chase")).slice(-1)[0].result === "escaped" && took <= 6, `${took.toFixed(1)} s`);
    t.check("…a lawHides stat", (await log("stat")).some(e => e.id === "lawHides"));
    await t.frames(3);
    t.check("the HUD shows 😎 LOST 'EM", /LOST/.test(await hud()), await hud());
    await t.shot("lost-em");

    // ── the verge is no hiding place from a cruiser looking straight at her: off the asphalt, in plain view ──
    await placeFast(0, 22);
    await t.game(`(${D}.L.grace = 0, ${D}.L.hint2 = 0, ctx.law.startChase("RECKLESS DRIVING", { msg: "🚨 TEST" }))`);
    await t.frames(3);
    await hideOffRoad(10.5);                     // on the grass verge, no trees between her and the road
    // the cruiser sits on the road 17 m back (a clear line; beyond the old 10 m "tucked away" range, inside hideSeen even at night)
    await t.game(`(() => { const u = ${D}.L.units.find(u => u.car && u.mode === "chase"), r = ctx.world.road, s = ctx.car.s - 17, p = r.point(s, 1.75, {});
        window.__vu = u; window.__vai = u.car.ai; u.car.ai = (dt, c) => { c.x = p.x; c.z = p.z; c.h = p.h; c.s = s; c.speed = 0; }; ${D}.L.chase.bust = 0; return true; })()`);
    // (stopped 17 m from a cruiser she's BUSTED in 25 frames: a 20-frame wait + the round trips below was a coin toss on a slow machine)
    await t.frames(10);
    const verge = await t.game(`${D}.hideInfo()`);
    t.check("on the verge with a cruiser 17 m away in clear view: NOT hiding (it notices her)", verge.kind === "" && verge.why === "seen", JSON.stringify(verge) + " night " + await t.game(`ctx.atmos && ctx.atmos.night`));
    t.check("…she's seen: no SEARCHING, no HIDING", await t.game(`${D}.L.chase && ${D}.L.chase.seen && !ctx.law.searching && ctx.law.hiding === ""`));
    // the same spot once the cruiser is far back (and can't see her): it counts
    await t.game(`(() => { const u = window.__vu, r = ctx.world.road, s = ctx.car.s - 260, p = r.point(s, 1.75, {}); u.car.ai = (dt, c) => { c.x = p.x; c.z = p.z; c.h = p.h; c.s = s; c.speed = 0; }; if (${D}.L.chase) ${D}.L.chase.bust = 0; return true; })()`);
    await t.until(`__lulu3d.ctx.law.hiding === "verge"`, "the same verge with the cruiser 260 m back: HIDING", 15000);
    t.check("…the same verge, the cruiser far back: HIDING (verge)", await t.game(`ctx.law.hiding === "verge"`));
    await t.game(`(window.__vu && window.__vu.car && (window.__vu.car.ai = window.__vai), ctx.law.clearHeat("test"), true)`);
    await t.frames(3);

    // ── shake it by taking an EXIT while they're searching ──
    await placeFast(0, 22);
    await t.game(`(${D}.L.grace = 0, ctx.law.startChase("RECKLESS DRIVING", { msg: "🚨 TEST" }))`);
    await t.frames(3);
    await unitsBack(260);
    await t.until(`__lulu3d.ctx.law.searching`, "out of sight: SEARCHING", 30000);
    await t.game(`(L3.emit("town:enter", { town: "lakewood", exitS: ctx.car.s }), true)`);
    await t.frames(2);
    t.check("taking an exit while they search = LOST 'EM", await t.game(`!ctx.law.chasing`) && (await log("cop:chase")).slice(-1)[0].result === "escaped");

    // ── a NEW LOOK (switching cars / paint / disguise) calls off a call-in ──
    await t.game(`(${D}.L.grace = 0, ctx.law.callIn("GRAND THEFT AUTO", { delay: 30 }), true)`);
    t.check("(a call-in is out)", await t.game(`ctx.law.reported`));
    await t.game(`ctx.law.changeLook("car")`);
    t.check("switching cars calls off the call-in — no chase", await t.game(`!ctx.law.reported && !ctx.law.chasing`));

    // ── the warrant file: a patrol who gets a good look recognises her… unless she's changed her look ──
    await t.game(`(${D}.L.lowKey = false, ${D}.L.grace = 0, ${D}.L.hold = 0, ctx.law.addWarrant(["JAYWALKING"]), true)`);
    t.check("open warrants → ⚠️ WANTED (ctx.law.wanted 1)", await t.game(`ctx.law.wanted === 1`));
    await placeFast(0, 18);
    await pace(12);
    await t.until(`__lulu3d.ctx.law.chasing`, "a patrol pacing her recognises her (OUTSTANDING WARRANT)", 60000);
    t.check("a patrol with a good look recognises her (OUTSTANDING WARRANT)", await t.game(`ctx.law.chasing && ${D}.L.chase.reason === "OUTSTANDING WARRANT"`));
    await t.game(`(ctx.law.standDown("test"), true)`);
    await dropPacer();
    await t.game(`(${D}.L.grace = 0, ctx.law.changeLook("paint"))`);
    t.check("a new look: the warrant file doesn't know her this run (wanted 0, lowKey)", await t.game(`ctx.law.lowKey && ctx.law.wanted === 0`));
    await t.frames(3);
    t.check("the HUD says 🥸 LOW PROFILE", /LOW PROFILE/.test(await hud()), await hud());
    await t.shot("low-profile");
    await placeFast(0, 18);
    await pace(12);
    await gameWait(4, "a patrol paces her for 4 s");
    t.check("…a patrol right behind her doesn't recognise the new look", await t.game(`!ctx.law.chasing`));
    await dropPacer();
    // tidy up for the rest of the test
    await t.L(`import("./js/core/save.js").then(m => (m.shared.update(s => { s.wanted = []; }), true))`);
    await t.game(`(Object.assign(ctx.law.config, { traps: true, patrols: true, apb: true }), ${D}.L.lowKey = false, ${D}.L.sus = 0, true)`);

    // ── a second chase: she stops → BUSTED → the pull-over ──
    await t.game(`(${D}.L.grace = 0, ${D}.FORCE.bustOutcome = "ticket")`);
    await t.game(`ctx.law.startChase("PASSING A STOPPED SCHOOL BUS", { msg: "🚨 BUS SIGN!" })`);
    t.check("ctx.law.startChase works from another feature", await t.game(`ctx.law.chasing && ctx.law.wanted >= 1`));
    await t.frames(10);
    // stop dead and park the cruiser right behind her
    await t.game(`(() => { const c = ctx.car; c.vx = c.vz = 0; const u = ${D}.L.units.find(u => u.mode === "chase");
        u.car.x = c.pos.x - Math.sin(c.h) * 7; u.car.z = c.pos.z - Math.cos(c.h) * 7; u.car.h = c.h; u.car.speed = 0; })()`);
    await t.until(`__lulu3d.state === "lawBust"`, "stopping with a cop on her tail = BUSTED", 60000);
    t.check("stopping with a cop on her tail = BUSTED", await st() === "lawBust");
    await t.until(`document.querySelectorAll("#dialog .opt").length > 0 || document.querySelector("#dialog.open")`, "the officer talks", 60000);
    await t.frames(10);
    await t.shot("bust-window");
    await talk(`[...document.querySelectorAll("#dialog .opt")].some(b => b.style.visibility !== "hidden")`, "Lulu gets to choose how to play it");
    t.check("Lulu gets to choose how to play it", (await t.L(`document.querySelectorAll("#dialog .opt").length`)) >= 3);
    await t.shot("bust-choice");
    await talk(`__lulu3d.state === "lawArrest"`, "a ticket outcome leads to the arrest", /Slip|snack|charm|Come clean/);
    t.check("booked → the arrest cinematic", await st() === "lawArrest");
    await t.until(`!!document.querySelector("#lawUI .law-head:not(.hidden)")`, "UNDER ARREST header", 30000);
    await t.frames(30);
    await t.shot("arrest-cuffs");
    await t.until(`__lulu3d.state === "lawJail"`, "hauled to the precinct", 400000);
    t.check("hauled to PRECINCT 18½", await st() === "lawJail");
    await t.frames(30);
    await t.shot("precinct");
    // skip ahead to the cell
    await t.until(`__lulu3d.ctx.law._dbg.jail() && ["intake", "cell"].includes(__lulu3d.ctx.law._dbg.jail().phase)`, "booking & intake", 400000);
    await t.frames(25);
    await t.shot("booking");
    await t.until(CELL, "the cell menu", 400000);
    const sv = await save2d();
    t.check("booking counts an offense (shared 2D save)", sv.offenses === 1, `offenses ${sv.offenses}`);
    t.check("the lockup is saved for a refresh (mode 'cell')", sv.lockup && sv.lockup.mode === "cell", JSON.stringify(sv.lockup || null).slice(0, 120));
    t.check("charges carried into the cell", sv.lockup && sv.lockup.charges.includes("PASSING A STOPPED SCHOOL BUS"));
    await t.frames(10);
    await t.shot("cell");
    // lawyer menu with the controller: → (D-pad right, down) + ✕, then ○ back
    await t.game(`document.querySelector("#lawLawyer").click()`);
    await t.frames(3);
    t.check("the lawyer menu lists the 2D tiers", await t.L(`/Public Defender/.test(document.querySelector("#screenCard").textContent) && /Hotshot/.test(document.querySelector("#screenCard").textContent)`));
    await t.shot("lawyers");
    await t.tap(1);
    t.check("○ goes back to the cell menu", await t.L(`!!document.querySelector("#lawEsc")`));

    // ── 🗝️ ci/freedom (golden rule 14): a FAILED pick isn't the end — caught, ATTEMPTED ESCAPE, and she may try again (harder) ──
    await t.game(`document.querySelector("#lawEsc").click()`);
    await t.frames(4);
    const pins0 = await t.game(`${D}.jail().lock && ${D}.jail().lock.pins`);
    for (let i = 0; i < 8 && await t.game(`${D}.jail() && ${D}.jail().phase === "pick" && !${D}.jail().lock.result`); i++) {
      await t.game(`(() => { const lk = ${D}.jail().lock; lk.pos = lk.zoneC > 0.5 ? 0.02 : 0.98; lk.dir = 0; lk.armT = 0; })()`);
      await t.tap(0);
    }
    await t.until(`((JSON.parse(localStorage.getItem("luluSaveV2") || "{}").lockup || {}).escFails | 0) === 1 && !!document.querySelector("#lawEsc") && !document.getElementById("screen").classList.contains("hidden")`, "back in the cell after the failed pick", 20000);
    await t.frames(4);
    const esc1 = await t.L(`document.querySelector("#lawEsc").textContent`);
    t.check(`a failed pick: caught, ATTEMPTED ESCAPE on the sheet — and the button offers another try (${esc1.replace(/\s+/g, " ")})`, /Try again/.test(esc1) && (await save2d()).lockup.charges.includes("ATTEMPTED ESCAPE") && (await save2d()).lockup.escTries === 1);
    await t.shot("escape-try-again");
    // ── jailbreak: pick the lock (her second try: more pins than the first) ──
    await t.game(`(${D}.FORCE.escapeKind = "keys", document.querySelector("#lawEsc").click())`);
    await t.frames(4);
    t.check(`escape starts the lockpick — harder the second time (${pins0} → ${await t.game(`${D}.jail().lock.pins`)} pins)`, await t.game(`${D}.jail().phase === "pick"`) && await t.game(`${D}.jail().lock.pins`) > pins0);
    t.check("the escape attempt is burned at once (no refresh exploit)", (await save2d()).lockup.escUsed === true);
    await t.frames(8);
    await t.shot("lockpick");
    for (let i = 0; i < 8 && await t.game(`${D}.jail() && ${D}.jail().phase === "pick" && !${D}.jail().lock.result`); i++) {
      await t.game(`(() => { const lk = ${D}.jail().lock; lk.pos = lk.zoneC; lk.dir = 0; lk.armT = 0; })()`);
      await t.tap(0);
    }
    t.check("hitting the green zone picks every pin", await t.game(`${D}.jail().lock.result === "win"`));
    await t.until(`__lulu3d.ctx.law._dbg.jail() && __lulu3d.ctx.law._dbg.jail().phase === "escape"`, "the jailbreak vignette plays", 60000);
    await t.frames(30);
    await t.shot("jailbreak");
    // (features/places: out of a REAL precinct she walks out of its front door on foot, in control — her car behind the
    //  impound lot's fence, a parked car to borrow; with no town to take her, the old flow: back on the road)
    await t.until(`["intro", "playing", "footRun"].includes(__lulu3d.state)`, "back out as a fugitive (on the road, or on foot at the precinct door)", 120000);
    const out = await t.game(`(() => { const F = ctx.foot.debug && ctx.foot.debug.F, sp = ctx.civic && ctx.civic.spot && ctx.civic.spot("precinct"); return { state: L3.state, phase: F && F.phase, town: ctx.town.active ? ctx.town.id : null,
      door: F && sp ? +Math.hypot(F.pos.x - sp.x, F.pos.z - sp.z).toFixed(1) : null, own: ctx.foot.ownCar, imp: !!(ctx.civic && ctx.civic.debug && ctx.civic.debug.impoundedCar && ctx.civic.debug.impoundedCar()) }; })()`);
    if (out.state === "footRun") {
      await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on her feet, in control", 15000);
      t.check("jailbreak in a town: out of the precinct's front door on foot (≤ 12 m), in control", out.town && out.door != null && out.door <= 12, JSON.stringify(out));
      // (her car: at the kerb out front when it's hers and in one piece, else behind the impound lot's fence — either way
      //  she knows where it is)
      const pc = await t.game(`(() => { const c = ctx.foot.parkedCar, F = ctx.foot.debug.F; return c ? { d: +Math.hypot(c.x - F.pos.x, c.z - F.pos.z).toFixed(1), drivable: c.drivable } : null; })()`);
      t.check("…her car: at the kerb nearby (≤ 25 m, drivable) or behind the impound fence", (out.own === "parked" && pc && pc.d <= 25 && pc.drivable) || (out.own === "gone" && out.imp), JSON.stringify({ out, pc }));
    }
    const sv2 = await save2d();
    t.check("jailbreak counted (shared save.escapes)", sv2.escapes === 1);
    t.check("fugitive lockup persisted", sv2.lockup && sv2.lockup.mode === "fugitive");
    t.check("open charges go on the warrant file", Array.isArray(sv2.wanted) && sv2.wanted.length > 0);
    t.check("ctx.law.fugitive", await t.game(`ctx.law.fugitive && ctx.law.wanted >= 1`));
    // (on foot: into a car for the high-heat checks below — as a player would borrow one)
    if (await t.game(`L3.state === "footRun"`)) await t.game(`(ctx.foot.end("test"), L3.setState("playing"), true)`);
    await t.until(`__lulu3d.state === "playing"`, "countdown ends", 60000);
    // high heat: K9, missile, chopper
    await t.game(`(${D}.L.fug.t = 60, ${D}.L.grace = 99, ${D}.spawnK9(), ${D}.fireMissile(), ${D}.ensureChopper())`);
    await t.frames(30);
    t.check("5★ brings the chopper", await t.game(`!!${D}.L.chopper`));
    t.check("the HUD shows the FUGITIVE stars", await t.L(`/FUGITIVE/.test((document.querySelector(".law-wanted") || {}).textContent || "")`));
    await t.shot("fugitive-chopper");

    // ── a refresh keeps the fugitive heat (like the 2D lockup) ──
    await t.page.reload();
    await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "reboots", 120000);
    await t.frames(5);
    t.check("title card warns she's a FUGITIVE", await t.L(`/FUGITIVE/.test(document.querySelector("#screenCard").textContent)`));
    await t.game(`L3.startRun({ mode: "cruise" })`);
    await t.until(`__lulu3d.state === "playing"`, "drives again", 60000);
    t.check("still a fugitive after the refresh", await t.game(`ctx.law.fugitive`));

    // ── pepper-spraying a cop = assaulting an officer ──
    await t.game(`(${D}.L.grace = 99, ${D}.spawnPatrol({ fast: true, oncoming: false }))`);
    await t.game(`(() => { const u = ${D}.L.units[0]; const c = ctx.car; u.car.free = true; u.car.ai = () => {}; u.car.x = c.pos.x + Math.sin(c.h) * 8; u.car.z = c.pos.z + Math.cos(c.h) * 8; })()`);
    await t.game(`L3.emit("item:use", { id: "pepper", x: ctx.car.pos.x + Math.sin(ctx.car.h) * 8, z: ctx.car.pos.z + Math.cos(ctx.car.h) * 8 })`);
    // (ci/arrestfix — the owner's standing rule: NOTHING arrests her automatically: a three-star chase she can run from)
    await t.frames(6);
    t.check("pepper-spraying a cop → a 3★ chase (never an automatic arrest)", await t.game(`L3.state === "playing" && ctx.law.chasing && ctx.law.wanted >= 3`), JSON.stringify(await t.game(`({ st: L3.state, w: ctx.law.wanted })`)));
    t.check("…for ASSAULTING AN OFFICER", await t.game(`${D}.L.chase && ${D}.L.chase.charges.some(c => /ASSAULTING/.test(c))`));
    // (…and when they DO catch her: the arrest, for that)
    await t.game(`ctx.law.arrest(${D}.L.chase.charges.slice())`);
    await t.until(`__lulu3d.state === "lawArrest"`, "caught after the pepper spray", 30000);
    t.check("caught → arrested for ASSAULTING AN OFFICER", await t.L(`/ASSAULTING/.test(document.querySelector("#lawUI .law-head").textContent)`));
    // straight to court (skip the cinematic + booking with ✕)
    await toCell("booked again");
    const before = await save2d();
    await t.game(`(${D}.FORCE.quietCourt = true, ${D}.FORCE.guest = "abba", document.querySelector("#lawCourtBtn").click())`);
    await t.until(`__lulu3d.state === "lawCourt"`, "to court", 30000);
    await t.until(`!!document.querySelector("#dialog.open")`, "the trial opens", 120000);
    await t.frames(20);
    await t.shot("court-judge");
    await talk(`[...document.querySelectorAll("#dialog .opt")].some(b => b.style.visibility !== "hidden")`, "asked how she pleads");
    t.check("how do you plead (3 defenses + plea bargain)", (await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent).join("|")`)).includes("Plea bargain"));
    await t.shot("court-plead");
    // (features/places: after court she's in the courthouse — its lobby, a room — or out of its door on foot)
    await talk(`["lawExit", "intro", "playing", "interior", "footRun"].includes(__lulu3d.state)`, "the plea is accepted", /Plea bargain/);
    const after = await save2d();
    const verdict = (await log("law:verdict")).slice(-1)[0] || {};
    t.check("plea bargain → a fine", verdict.verdict === "fine" && verdict.plea === true, JSON.stringify(verdict));
    t.check("…paid out of the shared wallet", after.totalCoins < before.totalCoins, `${before.totalCoins} → ${after.totalCoins}`);
    t.check("…and no strike for the plea", (after.convictions || 0) === (before.convictions || 0));
    t.check("court clears the lockup and warrants", !after.lockup && (!after.wanted || after.wanted.length === 0));
    if (await st() === "lawExit") { await t.frames(20); await t.shot("court-exit"); }
    t.check("out of court: in the courthouse or out of its door, in control", await toRoad("after court"), await st());

    // ── a jail verdict: serve the sentence, walk out ──
    await t.until(`__lulu3d.state === "playing"`, "playing again", 60000);
    await t.game(`(${D}.FORCE.verdict = "jail", ctx.law.arrest(["GRAND THEFT AUTO", "JOYRIDING"], { skipCinematic: true }))`);
    await toCell("booked for GTA");
    await t.game(`document.querySelector("#lawCourtBtn").click()`);
    await t.until(`!!document.querySelector("#dialog.open")`, "second trial", 120000);
    await talk(`__lulu3d.ctx.law._dbg.jail() && __lulu3d.ctx.law._dbg.jail().phase === "serve"`, "guilty → serving the sentence", /Beg|Plead|Bubbe|crazy|good girl|OBJECT|Dazzle|Lie|Blame|insanity|Tip|Bribe/);
    t.check("a jail verdict adds a conviction", (await save2d()).convictions === 1);
    t.check("serving is persisted (lockup 'serving')", (await save2d()).lockup.mode === "serving");
    await t.frames(30);
    await t.shot("serving");
    { const v0 = t.page.viewportSize(); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(20);          // (the phone on its side: the plaque, the bar and her words covered the two of them)
      const q = await t.L(`(() => { const R = s => { const e = document.querySelector(s); if (!e || e.classList.contains("hidden")) return null; const r = e.getBoundingClientRect(); return { l: r.left | 0, r: r.right | 0, t: r.top | 0, b: r.bottom | 0 }; }, J = __lulu3d.ctx.law._dbg.jail(); return { cap: R("#lawUI .law-cap"), bar: R("#lawUI .law-bar .track"), mid: innerWidth / 2, w: innerWidth }; })()`);
      t.check("serving, sideways: the plaque and its bar stand in the corner, off the cell and off each other", q.cap && q.bar && q.cap.l >= 0 && q.cap.r < q.mid - 60 && q.bar.r < q.mid - 60 && q.bar.t >= q.cap.b, JSON.stringify(q)); await t.page.setViewportSize(v0); await t.frames(10); }
    await t.game(`${D}.jail().serve.serveDays = ${D}.jail().serve.total - 2`);
    for (let i = 0; i < 6; i++) await t.tap(0);
    await t.until(`["lawExit", "intro", "playing", "interior", "footRun"].includes(__lulu3d.state)`, "time served → walk out", 300000);
    t.check("time served clears the lockup", !(await save2d()).lockup);

    // ── a cop-caused wreck is claimed by law (priority 30) ──
    // With the foot feature present her car is impounded after time served, so she walks
    // out (as in 2D); start a fresh drive for the rest of the test either way.
    await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "back outside after serving", 300000);
    if (await st() !== "playing") await t.game(`L3.startRun({ mode: "cruise" })`);
    await t.until(`__lulu3d.state === "playing"`, "driving", 300000);
    await t.game(`(ctx.G.invT = 0, ctx.G.hearts = 1, L3.damage(1, "Rammed a cruiser", "cop"))`);
    await t.until(`__lulu3d.state === "lawArrest"`, "wrecking against a cop → arrest", 60000);
    t.check("wrecking against a cop → arrest (hooks.wreck)", await st() === "lawArrest");
    t.check("…for DESTROYING A POLICE CRUISER", await t.L(`/DESTROYING/.test(document.querySelector("#lawUI .law-head").textContent)`));

    // phone portrait: the cell menu doesn't break the layout
    await toCell("cell again");
    await t.page.setViewportSize({ width: 390, height: 800 });
    await t.frames(6);
    t.check("portrait: the cell menu fits on screen", await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; })()`));
    await t.shot("cell-portrait");
  },
};
