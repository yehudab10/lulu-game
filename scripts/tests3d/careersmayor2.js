// 🗳️ CAREERS STAGE 4 — RUNNING FOR MAYOR, part 2 (the campaign → the count). Part 1 (careersmayor) is the filing. (features/careers/election.js + roles/mayor.js; plan §6.7):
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
  name: "careersmayor2",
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

    await leaveHall();      // (the shared opening walked her into City Hall: out first, the steps below come back in)
    // she's on the ballot already (part 1 plays the filing): term 25, filed on day 3 with 16 signatures
    await g(`(() => { const c = ${D}.S().civic; c.term = 25; c.town = "midwood"; c.sigs = Array.from({ length: 16 }, (_, i) => "midwood:s" + i); c.filed = { term: 25, town: "midwood", slogan: 4, at: Date.now(), paid: true }; ${D}.hire("candidate"); ${D}.S().roles.candidate.rank = 2; return true; })()`);
    await at(6);
    t.check("on the ballot: rank 2", await g(`${C}.rank("candidate") === 2`));

    await step("canvass: a lawn sign", async () => {
      await g(`(${D}.start("candidate", 777), true)`); await t.frames(4);
      t.check("a canvass round: no petition doors", await g(`${D}.S().shift.calls.every(c => !/^sign_/.test(c.id))`));
      const tg = await g(`(() => { const t = ${D}.target(); return t && { x: t.x, z: t.z, door: t.door }; })()`);
      const dp = await doorAt(tg.door);
      await g(`(${D}.K.quiet = true, ${D}.K.force.pick = "well", true)`);
      await place(dp.x + dp.nx * 1.2, dp.z + dp.nz * 1.2, -dp.nx, -dp.nz);
      await t.until(`__lulu3d.ctx.careers.debug.S().civic.canvass.length > 0`, "the canvass call runs", 10000);
      await t.frames(10);
      const cv = await g(`JSON.parse(JSON.stringify(${D}.S().civic.canvass))`);
      t.check(`won over → that door is on her list (${cv.join(",")})`, cv.length === 1 && cv[0] === tg.door);
      await g(`(${D}.end("walked"), ${D}.K.force.pick = null, ${D}.K.quiet = false, true)`);
      await g(`(${D}.campaign.CP.signs && (${D}.campaign.CP.signs.at = null), ${D}.campaign.signsTick(), true)`); await t.frames(6);
      const sg = await g(`(() => { const G = ${D}.campaign.CP.signs; if (!G) return null; const o = {}; for (const [k, m] of Object.entries(G.boards)) o[k] = m.count; return { o, posts: G.posts.count }; })()`);
      const dbg = await g(`(() => { const h = ctx.homes.homes().find(x => x.id === ${JSON.stringify("__D__")}); const me = ctx.foot.pos; return h ? { st: h.status, d: Math.round(Math.hypot(h.door.x - me.x, h.door.z - me.z)), ap: !!h.ap } : "no home"; })()`.replace("__D__", tg.door));
      t.check(`her sign stands on that lawn + the NPCs' on about one in six (${JSON.stringify(sg)} ${JSON.stringify(dbg)})`, !!sg && sg.o.lulu >= 1 && (sg.o.marxdani + sg.o.pickleman) >= 1 && sg.posts === sg.o.lulu + sg.o.marxdani + sg.o.pickleman);
      // (the sign on that lawn from the pavement, looking at the house)
      await place(dp.x + dp.nx * 5 + dp.nz * 2, dp.z + dp.nz * 5 - dp.nx * 2, -dp.nx, -dp.nz); await t.frames(30);
      await shots("lawn", 20);
    });

    await step("posters + the rally", async () => {
      if (!await enterHall()) return;
      const c0 = await coins();
      await permits(); await pickOpt(/My campaign/);
      await pickOpt(/poster · 50/); await drain(6);
      t.check("a poster: 50 spent, counted", c0 - await coins() === 50 && await g(`${D}.S().civic.posters`) === 1);
      await away();
      await permits(); await pickOpt(/My campaign/);
      await pickOpt(/rally · 200/); await drain(6);
      t.check("the rally booked: 200 spent, the steps are hers", c0 - await coins() === 250 && await g(`!!${D}.S().civic.rally && ${D}.S().civic.rally.booked`));
      await away();
      await leaveHall();
      const sp = await g(`(() => { const s = ctx.town.spot("cityhall"); return { x: s.x, z: s.z, nx: s.nx, nz: s.nz }; })()`);
      const rs = await g(`${D}.campaign.RS.stand`);
      await place(sp.x + sp.nx * rs, sp.z + sp.nz * rs, sp.nx, sp.nz); await t.frames(30);
      t.check("out front: her posters on boards + the rally's podium + a crowd", await g(`!!${D}.campaign.CP.posters && !!${D}.campaign.CP.rally`));
      await t.frames(40);
      await shots("rally", 30);
      if (SHOTS) {          // (the speech, played by hand: the set shot from the crowd's side)
        await g(`(${D}.campaign.runRally(), true)`);
        for (let k = 0; k < 3; k++) { await opts(); if (k === 0) await shots("speech", 24); await pickOpt(/Midwood! I see you|pothole|bench for every|Vote Lulu/); await t.frames(30); }
        await t.until(`!(__lulu3d.ctx.careers.debug.campaign.CP.rally && __lulu3d.ctx.careers.debug.campaign.CP.rally.running)`, "the rally ends", 20000);
        await g(`(${D}.S().civic.rally.q = 0, ${D}.S().civic.rally.booked = true, ${D}.campaign.CP.rally && (${D}.campaign.CP.rally.running = false), true)`);
        await t.frames(120);
      }
      await g(`(${D}.campaign.CP.force.pick = "best", ${D}.election.EL.force.quiet = true, true)`);
      if (!await g(`!!${D}.campaign.CP.rally`)) { await t.frames(30); }
      const q = await g(`${D}.campaign.runRally()`);
      t.check(`the rally, played: three good lines → a roaring score (${q})`, q === 1 && await g(`${D}.S().civic.rally.q`) === 1);
      await g(`(${D}.campaign.CP.force.pick = null, ${D}.election.EL.force.quiet = false, true)`);
    });

    await step("the debate", async () => {
      await at(9, 19);
      await g(`(${D}.debate.DB.force.hour = 19, true)`);
      if (!await enterHall()) return;
      t.check("debate night: three podiums, the NPCs at theirs, Yenta moderating", await g(`!!${R}.data.debate && !!${R}.byId.deb_marxdani && !!${R}.byId.deb_pickleman && !!${R}.byId.moderator && ${R}.hots.some(h => h.id === "debate")`));
      await shots("debate", 16);
      await g(`(${D}.debate.DB.force.pick = "best", ${D}.election.EL.force.quiet = true, true)`);
      const q = await g(`${D}.debate.runDebate(${R})`);
      t.check(`the debate, played: her best line each time (${q})`, q === 1 && await g(`${D}.S().civic.debate.q === 1 && !${D}.S().civic.debate.cut`));
      t.check("…once a term: no podium row after", !await g(`${D}.debate.debateNight("midwood")`));
      await g(`(${D}.debate.DB.force.pick = null, ${D}.election.EL.force.quiet = false, true)`);
      await leaveHall();
    });

    await step("the vote", async () => {
      await at(12, 10);
      if (!await enterHall()) return;
      t.check("vote day: the booth in the lobby, ✋ Vote", await g(`!!${R}.data.booth && ${R}.hots.some(h => h.id === "booth")`));
      await shots("booth", 16);
      await useHot("booth");
      const o = await opts();
      t.check(`the ballot: the three names + slogans (${JSON.stringify(o).slice(0, 200)})`, o.filter(x => / — "/.test(x)).length === 3 && o.some(x => /Lulu/.test(x)));
      await pickOpt(/Lulu/); await drain();
      t.check("one ballot, for her, by the booth", await g(`${D}.S().civic.ballot.cand === "lulu" && ${D}.S().civic.ballot.how === "booth" && ${D}.S().civic.ballot.term === 25`));
      const nb = await g(`${D}.election.EL.stats.ballots`);
      await useHot("booth"); await t.frames(6); const o2 = await t.L(`[...document.querySelectorAll("#dialog .opt")].length`); await drain();
      t.check("once: the poll worker says she voted already — no second ballot", await g(`${D}.election.EL.stats.ballots`) === nb && !o2);
      await away();
      await leaveHall();
    });

    await step("the count", async () => {
      // her effort: the lawns, posters, the rally + the debate she did, two endorsements (react's cast, forced here)
      await g(`(() => { const c = ${D}.S().civic; for (let i = 0; i < 9; i++) c.canvass.push("midwood:c" + i); c.posters = 3; ${D}.election.EL.force.endorse = [{ id: "sol", name: "Sol", yes: true }, { id: "rubin", name: "Mrs. Glick", yes: true }]; ${D}.election.EL.force.facts = { trusted: 2, generous: 1 }; return true; })()`);
      await at(12, 21);
      const r = await g(`JSON.parse(JSON.stringify(${D}.S().civic.result))`);
      t.check(`20:00 → the count (${JSON.stringify(r)})`, !!r && r.term === 25 && r.ran && Object.values(r.pct).reduce((a, b) => a + b, 0) === 100);
      t.check("a hard campaign wins Midwood: mayor-elect for term 26", r && r.winner === "lulu" && await g(`${D}.S().civic.elect && ${D}.S().civic.elect.term === 26 && ${D}.S().civic.elect.town === "midwood"`));
      t.check("the rosette comes off: no candidate any more", !await g(`${C}.has("candidate")`));
      const card = await t.L(`import("./js/features/phone/apps.js").then(m => (m.JOB_EXTRAS.find(x => x.id === "election") || {}).html())`);
      t.check("📱 › 💼 Jobs: \"The count is in\" until she's seen it", /The count is in/.test(card || ""));
      const sp = await g(`(() => { const s = ctx.town.spot("cityhall"); return { x: s.x, z: s.z, nx: s.nx, nz: s.nz }; })()`);
      const ch = await g(`(() => { const s = ctx.town.spot("cityhall"), f = ${D}.campaign.front(s, ${D}.campaign.CS.herU, ${D}.campaign.CS.her); return { x: f.x, z: f.z }; })()`);
      await place(ch.x, ch.z, -sp.nx, -sp.nz); await t.frames(40);
      t.check("on City Hall's steps: the results board + the candidates + a crowd", await g(`!!${D}.campaign.CP.count && !!${D}.campaign.CP.count.g`));
      await t.frames(30);
      await shots("count", 30);
      if (SHOTS) {          // (the count, played: the bars grow, the clerk, her speech)
        await g(`(${D}.campaign.runCount(), true)`);
        await t.frames(60);
        await shots("bars", 10);
        await opts(); await shots("victory", 16);
        await pickOpt(/Thank you|Kugel|car/); await t.frames(40);
      } else {
        await g(`(${D}.campaign.CP.force.pick = 0, ${D}.election.EL.force.quiet = true, true)`);
        await g(`${D}.campaign.runCount()`);
      }
      t.check("the count, played: shown once (the 📱 row goes)", await g(`${D}.S().civic.shown === 25`));
      await g(`(${D}.campaign.CP.force.pick = null, ${D}.election.EL.force.quiet = false, true)`);
    });

    await step("sworn in", async () => {
      await at(15, 9);       // (term 26, day 1)
      t.check("the next term starts: she's the 🏛️ Mayor (elected, her office the town's top part of standing)", await g(`${C}.has("mayor") && ${C}.office() === 15 && ${C}.title() === "Mayor Lulu" && ${C}.civic.mayorOf("midwood") === "lulu"`));
      t.check("…and Lakewood's mayor is still Lakewood's", await g(`${C}.civic.mayorOf("lakewood") === "kugelman"`));
    });
  },
};
