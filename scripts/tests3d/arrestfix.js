// 🚔 ci/arrestfix — the owner, 2026-11-29: "after getting arrested in midwood, I went to court and after my case was
// dismissed it put me in the highway? Also when hitting a person it had a cop automatically arrest me?"
// On a PHONE (touch), the way she plays: ▶ PLAY → at home in Midwood → …
//   OUT OF COURT   arrested IN Midwood (in her car, on foot) → booked → court → dismissed / fined → out of MIDWOOD's
//                  courthouse door on foot (never the highway); bail / time served → Midwood's precinct door
//   A BUMP         hitting a person with a cop watching (fast or slow, in town or on the highway) → a chase she can run
//                  from, never an instant arrest
const W = require("../lib/qawatch.js");
const { startRelay } = require("../lib/party3d.js");
const ONLINE = process.env.ARREST_ONLINE === "1";
const PORT = 27000 + ((process.pid + 23) % 20000);
let relay = null;
const ONLY = (process.env.ARREST_ONLY || "").split(",").filter(Boolean);
const DEFAULT = ["car", "reload", "reloadBail", "covered", "beside", "bump", "loop"];
const want = k => (ONLY.length ? ONLY : DEFAULT).includes(k);

module.exports = {
  name: "arrestfix",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=world,foot,town,decor,law,places,homes,cars,impound,phone,streets,roadevents" + (ONLINE ? `,multiplayer,openworld,party&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}` : ""),
  save2d: { totalCoins: 600, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    if (ONLINE) relay = await startRelay(PORT);
    try { await body(t); } finally { if (relay) relay.kill(); }
  },
};
async function body(t) {
    const g = t.game;
    const D = "ctx.law._dbg";
    await t.L(`import("./js/core/ctx.js").then(m => { window.__ev = []; window.__states = []; m.on("state", e => __states.push(e.to)); for (const n of ["town:enter", "town:leave", "law:arrest", "law:verdict", "places:out", "run:start", "run:end"]) m.on(n, e => __ev.push(n + ":" + JSON.stringify(e || {}).slice(0, 140))); })`);
    const evs = () => t.L(`window.__ev.slice()`);
    const states = () => t.L(`window.__states.slice()`);
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const CELL = `__lulu3d.ctx.law._dbg.jail && __lulu3d.ctx.law._dbg.jail() && __lulu3d.ctx.law._dbg.jail().phase === "cell" && !!document.querySelector("#lawEsc")`;
    async function talk(untilCode, label, pickRe = null, max = 400) {
      for (let i = 0; i < max; i++) {
        if (await g(untilCode)) return true;
        const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
        if (opts.length) {
          const idx = pickRe ? opts.findIndex(o => pickRe.test(o)) : 0;
          if (idx >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${idx}].click()`); await t.frames(3); continue; }
        }
        await t.tap(0);
      }
      t.check(label, false, "never reached · state " + await g(`L3.state`) + " · " + (await states()).slice(-8).join(","));
      return false;
    }
    const home = async () => { await g(`ctx.onegame.home({ via: "test" })`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.town.active`, "home again", 60000); await t.frames(10); };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const where = () => g(`({ state: L3.state, town: ctx.town.active ? ctx.town.id : "HIGHWAY", foot: !!ctx.foot.active, s: Math.round(ctx.car.s), mode: ctx.G.mode })`);

    // ▶ PLAY: at home, on foot, in Midwood
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "▶ PLAY: on foot at home", 60000)) return;
    await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "home is in Midwood", 60000);
    t.check("▶ PLAY: at home in Midwood", await g(`ctx.town.active && ctx.town.id === "midwood"`), JSON.stringify(await where()));
    await g(`(${D}.FORCE.quietCourt = true, true)`);
    if (ONLINE) { const on = await t.until(`!!(__lulu3d.ctx.mp && __lulu3d.ctx.mp.worldSky && __lulu3d.ctx.mp.worldSky.on())`, "online: the world clock", 90000); console.log("   online:", on, JSON.stringify(await g(`({ shared: !!(ctx.town.debug && ctx.town.debug.sharedTown && ctx.town.debug.sharedTown()), worldTowns: !!(ctx.openworld && ctx.openworld.worldTowns && ctx.openworld.worldTowns()), road: !!(ctx.party && ctx.party.worldRoad && ctx.party.worldRoad()) })`))); }

    const toCourt = async (label, verdict) => {
      await g(`(${D}.FORCE.verdict = ${JSON.stringify(verdict)}, true)`);
      if (!await talk(CELL, `${label}: booked → the cell`)) return false;
      t.check(`${label}: the cell is Midwood's precinct`, await g(`ctx.town.active && ctx.town.id === "midwood"`), JSON.stringify(await where()));
      await t.L(`document.querySelector("#lawCourtBtn").click()`);
      if (!await t.until(`__lulu3d.state === "lawCourt"`, `${label}: to court`, 30000)) return false;
      return talk(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, `${label}: the trial → out`, /^(?!.*(💰|Plea|plea|[Bb]ribe|costs)).*/);
    };
    const outCheck = async (label, door) => {
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, `${label}: on foot`, 60000);
      await t.frames(20);
      const w = await where();
      t.check(`${label}: out in MIDWOOD, never the highway`, w.town === "midwood", JSON.stringify(w));
      const d = await g(`(() => { const sp = ctx.civic.spot(${JSON.stringify(door)}), p = ctx.foot.pos; return sp && p && ctx.town.active ? +Math.hypot(sp.x - p.x, sp.z - p.z).toFixed(1) : -1; })()`);
      t.check(`${label}: at the ${door}'s front door (${d} m)`, d >= 0 && d < 7);
      t.check(`${label}: on foot, in control`, w.foot && w.state === "footRun");
    };

    // ── 1a. arrested in her CAR in Midwood (the real cinematic) → court → dismissed ──
    if (want("car")) await step("car arrest", async () => {
      // into her car + a little way up the street
      await g(`(ctx.foot.end("test"), true)`); await t.frames(5);
      if (await g(`L3.state`) !== "playing") await g(`(L3.setState("playing"), true)`);
      await t.frames(30);
      await t.L(`window.__ev.length = 0; window.__states.length = 0`);
      console.log("   before:", JSON.stringify(await where()));
      const c0 = await coins();
      await g(`ctx.law.arrest(["RECKLESS ENDANGERMENT"])`);
      if (!await t.until(`__lulu3d.state === "lawArrest"`, "car: the arrest", 20000)) return;
      if (!await toCourt("car", "dismissed")) { console.log("   states:", (await states()).join(","), JSON.stringify(await where())); return; }
      console.log("   after:", JSON.stringify(await where()), (await states()).join(","));
      console.log("   events:", (await evs()).join(" | "));
      await outCheck("car → dismissed", "court");
      t.check(`car → dismissed: costs NOTHING, start to finish (💰${c0} → ${await coins()})`, (await coins()) === c0);
      await t.shot("arrestfix-out-of-court");
    });

    // ── 1b. on FOOT in Midwood (a walk round the block) → court → fined ──
    if (want("foot")) await step("foot arrest", async () => {
      await home();
      await t.L(`window.__ev.length = 0; window.__states.length = 0`);
      const f = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z, h: ctx.foot.facing })`);
      await g(`ctx.law.arrest(["JAYWALKING WITH ATTITUDE"], { onFoot: true, x: ${f.x}, z: ${f.z}, h: ${f.h || 0} })`);
      if (!await t.until(`__lulu3d.state === "lawArrest"`, "foot: the arrest", 20000)) return;
      if (!await toCourt("foot", "fined")) { console.log("   states:", (await states()).join(","), JSON.stringify(await where())); return; }
      console.log("   foot after:", JSON.stringify(await where()), (await states()).join(","));
      console.log("   events:", (await evs()).join(" | "));
      await outCheck("foot → fined", "court");
    });

    // ── 1c. on the HIGHWAY just past Midwood's exit (taken to Midwood's precinct) → court → dismissed ──
    if (want("hwy")) await step("highway arrest", async () => {
      await home();
      await g(`(ctx.foot.end("test"), true)`); await t.frames(4);
      await g(`(() => { if (ctx.town.active) ctx.town.leave("reset"); const s = (ctx.town.exitOf("midwood", ctx.car.s) || 4000) + 260, p = ctx.world.road.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); L3.state !== "playing" && L3.setState("playing"); return true; })()`);
      await t.frames(30);
      await t.L(`window.__ev.length = 0; window.__states.length = 0`);
      console.log("   hwy before:", JSON.stringify(await where()), JSON.stringify(await g(`(n => n && (n.town || (n.hw && n.hw.id)))(ctx.civic && ctx.civic.debug ? null : null)`)));
      await g(`ctx.law.arrest(["HIT AND RUN"])`);
      if (!await t.until(`__lulu3d.state === "lawArrest"`, "hwy: the arrest", 20000)) return;
      await t.frames(5);
      console.log("   hwy place:", JSON.stringify(await g(`ctx.civic.place`)));
      if (!await talk(`__lulu3d.state === "lawJail"`, "hwy: booked")) return;
      const P = await g(`ctx.civic.place`);
      console.log("   hwy jail place:", JSON.stringify(P), JSON.stringify(await where()));
      if (!await toCourt("hwy", "dismissed")) { console.log("   states:", (await states()).join(","), JSON.stringify(await where())); return; }
      console.log("   hwy after:", JSON.stringify(await where()), (await states()).join(","));
      console.log("   events:", (await evs()).join(" | "));
      await t.shot("arrestfix-hwy-out");
    });

    // ── 1e. RELOAD in the cell (a phone that switched apps / an update): the lockup comes back → court → out ──
    if (want("reload")) await step("reload", async () => {
      await home();
      await g(`(ctx.foot.end("test"), true)`); await t.frames(5);
      if (await g(`L3.state`) !== "playing") await g(`(L3.setState("playing"), true)`);
      await g(`ctx.law.arrest(["RECKLESS ENDANGERMENT"])`);
      if (!await t.until(`__lulu3d.state === "lawArrest"`, "reload: the arrest", 20000)) return;
      if (!await talk(CELL, "reload: booked")) return;
      await t.frames(30);
      const rc0 = await coins();
      await t.page.reload();
      await t.until(`!!(window.__lulu3d && __lulu3d.ctx && __lulu3d.state)`, "reload: the game boots again", 120000);
      await t.L(`import("./js/core/ctx.js").then(m => { window.__ev = []; window.__states = []; m.on("state", e => __states.push(e.to)); for (const n of ["town:enter", "town:leave", "law:arrest", "law:verdict", "places:out", "run:start", "run:end"]) m.on(n, e => __ev.push(n + ":" + JSON.stringify(e || {}).slice(0, 140))); })`);
      await t.until(`__lulu3d.state === "lawJail"`, "reload: back in the cell", 60000);
      console.log("   reload back:", JSON.stringify(await where()), JSON.stringify(await g(`ctx.civic && ctx.civic.place`)));
      await g(`(${D}.FORCE.quietCourt = true, ${D}.FORCE.verdict = "dismissed", true)`);
      // (nothing to read on the way back in — the cell menu just comes up, focused on 🏃 Escape: WAIT for it. A blind ✕
      //  mash (talk) could land the frame it appears — on CI's slow model load it did, and she broke out to the street)
      if (!await t.until(CELL, "reload: the cell menu", 60000)) return;
      await t.L(`document.querySelector("#lawCourtBtn").click()`);
      await t.until(`__lulu3d.state === "lawCourt"`, "reload: to court", 30000);
      await talk(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "reload: the trial → out", /^(?!.*(💰|Plea|plea|[Bb]ribe|costs)).*/);
      await t.frames(30);
      console.log("   reload after:", JSON.stringify(await where()), (await states()).join(","));
      console.log("   events:", (await evs()).join(" | "));
      await t.shot("arrestfix-reload-out");
      await outCheck("reload → dismissed", "court");
      t.check(`reload → dismissed: costs NOTHING (💰${rc0} → ${await coins()})`, (await coins()) === rc0);
    });

    // ── 1f. RELOAD in LAKEWOOD's cell → bail → out of LAKEWOOD's precinct door (never the highway) ──
    if (want("reloadBail")) await step("reload bail", async () => {
      await home();
      await g(`(ctx.foot.end("test"), true)`); await t.frames(4);
      if (await g(`L3.state`) !== "playing") await g(`(L3.setState("playing"), true)`);
      await g(`(ctx.town.leave("reset"), ctx.town.load("lakewood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "reload bail: Lakewood loads", 120000);
      await g(`(L3.state !== "playing" && L3.setState("playing"), ctx.town.enter({ town: "lakewood", speed: 0 }))`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood"`, "reload bail: in Lakewood", 15000)) return;
      await t.frames(10);
      await g(`ctx.law.arrest(["DOUBLE PARKING (TRIPLE, ACTUALLY)"])`);
      if (!await t.until(`__lulu3d.state === "lawArrest"`, "reload bail: the arrest", 20000)) return;
      if (!await talk(CELL, "reload bail: booked")) return;
      await t.page.reload();
      await t.until(`!!(window.__lulu3d && __lulu3d.ctx && __lulu3d.state)`, "reload bail: boots again", 120000);
      await t.L(`import("./js/core/ctx.js").then(m => { window.__ev = []; window.__states = []; m.on("state", e => __states.push(e.to)); })`);
      await t.until(`__lulu3d.state === "lawJail"`, "reload bail: back in the cell", 60000);
      // (WAIT for the cell menu, as in "reload" above: a blind ✕ mash can land the frame it appears, focused on 🏃 Escape —
      //  on CI's slow model load it did, two nights running: lawJail → footRun, out to the street)
      if (!await t.until(CELL, "reload bail: the cell menu", 60000)) return;
      await t.L(`document.querySelector("#lawBail").click()`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "reload bail: out", 90000);
      await t.frames(20);
      const w = await where();
      t.check("reload bail: out in LAKEWOOD, never the highway", w.town === "lakewood", JSON.stringify(w));
      const d = await g(`(() => { const sp = ctx.civic.spot("precinct"), p = ctx.foot.pos; return sp && p && ctx.town.active ? +Math.hypot(sp.x - p.x, sp.z - p.z).toFixed(1) : -1; })()`);
      t.check(`reload bail: at the precinct's front door (${d} m)`, d >= 0 && d < 7);
      t.check("reload bail: …and still WANTED till court (the bail rule)", await g(`ctx.law.warrants.length > 0`));
    });

    // ── 2. A BUMP: a patrol sees her hit a walker at speed, no chase on → a chase she can run from, never an arrest ──
    // ── 2b. COVERED: the plea question closed / covered by another line before she picks (CI: −45, a bribe picked for her)
    //        → a plain defence, never the bribe or the plea deal: a dismissal costs NOTHING (3 tries: the options are random) ──
    if (want("covered")) await step("covered", async () => {
      for (let k = 0; k < 3; k++) {
        await home();
        await g(`(${D}.FORCE.verdict = "dismissed", ctx.law.arrest(["JAYWALKING WITH ATTITUDE"], { skipCinematic: true }))`);
        if (!await talk(CELL, `covered ${k}: the cell`)) return;
        const c0 = await coins();
        await t.L(`document.querySelector("#lawCourtBtn").click()`);
        if (!await t.until(`__lulu3d.state === "lawCourt"`, `covered ${k}: to court`, 30000)) return;
        // skip the lines up to the plea question, then close it under her (another feature's line would do the same)
        let first = null;
        for (let i = 0; i < 400; i++) {
          const o = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
          if (o.length >= 4) { first = o[0]; break; }
          await t.tap(0); await t.frames(2);
        }
        await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`);
        if (!await talk(`__lulu3d.state === "footRun"`, `covered ${k}: the trial → out`, /^(?!.*(💰|Plea|plea|[Bb]ribe|costs)).*/)) return;
        const c1 = await coins();
        t.check(`covered ${k}: nobody picked → a plain defence, dismissed, costs NOTHING (${c0} → ${c1}; option 1 was "${(first || "").slice(0, 40)}")`, c1 === c0);
        await t.frames(10);
      }
    });

    if (want("bump")) await step("bump", async () => {
      await home();
      await g(`(ctx.foot.end("test"), true)`); await t.frames(4);
      await g(`(() => { if (ctx.town.active) ctx.town.leave("reset"); const s = 7000, p = ctx.world.road.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.world.prebuild(s); L3.state !== "playing" && L3.setState("playing"); return true; })()`);
      await t.frames(20);
      await g(`(ctx.law.standDown && ctx.law.standDown("test"), ${D}.L.grace = 0, ${D}.spawnPatrol({ fast: false, oncoming: false }), true)`);
      await t.frames(4);
      const fast = `(ctx.car.vx = Math.sin(ctx.car.h) * 30, ctx.car.vz = Math.cos(ctx.car.h) * 30, ctx.car.vF = 30, ctx.G.invT = 0, true)`;
      await g(`(() => { const u = ${D}.L.units[0]; if (!u || !u.car) return false; const c = ctx.car; u.car.free = true; u.car.ai = () => {}; u.car.x = c.pos.x - Math.sin(c.h) * 9; u.car.z = c.pos.z - Math.cos(c.h) * 9; return true; })()`);
      await g(fast);
      t.check("bump: a patrol right behind her sees it", await g(`ctx.law.copSees(ctx.car.pos.x, ctx.car.pos.z, 70)`));
      await g(`(${D}.L.grace = 0, L3.emit("crash", { kind: "ped" }), true)`);
      await t.frames(30);
      const b = await g(`({ state: L3.state, chasing: ctx.law.chasing, heat: ctx.law.wanted })`);
      t.check("bump: hitting a walker in front of a cop (no chase on) → a CHASE, not an arrest", b.state === "playing" && b.chasing, JSON.stringify(b));
      // the roadside walker / the parade marcher the same way (law.struck — chased or not)
      t.check("bump: law.struck (the bonked walker, the parade) never arrests", (await g(`ctx.law.struck(["HIT AND RUN", "RECKLESS ENDANGERMENT"])`)) === "chase");
      await t.frames(20);
      t.check("bump: still driving, still chased", await g(`L3.state === "playing" && ctx.law.chasing`), await g(`L3.state`));
      // a cop in the car, pepper-sprayed: three stars, no arrest
      await g(`(() => { const u = ${D}.L.units.find(u => u.car); if (u) { const c = ctx.car; u.car.x = c.pos.x + Math.sin(c.h) * 8; u.car.z = c.pos.z + Math.cos(c.h) * 8; } return true; })()`);
      await g(`L3.emit("item:use", { id: "pepper", x: ctx.car.pos.x + Math.sin(ctx.car.h) * 8, z: ctx.car.pos.z + Math.cos(ctx.car.h) * 8 })`);
      await t.frames(20);
      t.check("bump: pepper-spraying a cop → 3★, never an automatic arrest", await g(`L3.state === "playing" && ctx.law.wanted >= 3`), JSON.stringify(await g(`({ s: L3.state, w: ctx.law.wanted })`)));
      await g(`(ctx.law.standDown("test"), ctx.law.clearHeat(""), true)`);
      await t.frames(10);
    });

    // ── 3. THE LOOP: from the old drop spot (metre 12) back past 0, and over a lap's end — no end, no start, no reset ──
    if (want("loop")) await step("loop", async () => {
      await home();
      await g(`(ctx.foot.end("test"), true)`); await t.frames(4);
      await t.L(`window.__ev.length = 0`);
      const drive = async (s0, dir, metres, label) => {
        await g(`(() => { if (ctx.town.active) ctx.town.leave("reset"); const s = ${s0}, p = ctx.world.road.point(s, ${dir > 0 ? 1.75 : -1.75}, {}); const h = ${dir > 0} ? p.h : p.h + Math.PI; ctx.car.place(p.x, p.z, h); ctx.car.s = s; ctx.car.d = ${dir > 0 ? 1.75 : -1.75}; ctx.car.vx = Math.sin(h) * 25; ctx.car.vz = Math.cos(h) * 25; ctx.car.vF = 25; ctx.world.prebuild(s); ctx.law.hold(999); ctx.G.invT = 999; L3.state !== "playing" && L3.setState("playing"); return true; })()`);
        const rows = [];
        for (let i = 0; i < 90; i++) {
          // (cruise control: keep her at ~90 km/h along the road, the way she's facing)
          // (an empty road: she's driven on rails here, and a slow van in her lane held her back to 337 m once. It's about the road, not the traffic)
          await g(`(() => { ctx.traffic.clear(); const c = ctx.car, n = ctx.world.road.nearest(c.pos.x, c.pos.z, c.s, {}); const h = ${dir > 0} ? n.h : n.h + Math.PI; const p = ctx.world.road.point(n.s, ${dir > 0 ? 1.75 : -1.75}, {}); c.place(p.x, p.z, h); c.s = n.s; c.vx = Math.sin(h) * 25; c.vz = Math.cos(h) * 25; c.vF = 25; return true; })()`);
          await t.frames(6);
          const r = await g(`(() => { const c = ctx.car, w = ctx.world, k = Math.floor(c.s / 200); return { s: Math.round(c.s), st: L3.state, d: +c.d.toFixed(1), built: !!(w.chunks && (w.chunks.has ? w.chunks.has(k) : w.chunks[k])), y: +c.pos.y.toFixed(2) }; })()`);
          rows.push(r);
          if (Math.abs(r.s - s0) > metres) break;
        }
        const bad = rows.filter(r => r.st !== "playing" || !r.built || Math.abs(r.d) > 4 || !Number.isFinite(r.s) || r.y < -1);
        const moved = rows.length ? Math.abs(rows[rows.length - 1].s - s0) : 0;
        t.check(`loop: ${label} — the road is there all the way, she keeps driving (${moved} m)`, moved > metres * 0.6 && !bad.length, JSON.stringify({ bad: bad.slice(0, 3), first: rows[0], last: rows[rows.length - 1] }));
        return rows;
      };
      // (the lap's seam: every 16 km — seamless both ways; the road's very FIRST metre is a real edge: reported to the
      //  coordinator — a court drop no longer puts her anywhere near it, see "reload")
      await drive(16000 - 300, 1, 600, "forwards over a lap's end (16 km)");
      await drive(16000 + 300, -1, 600, "backwards over a lap's end");
      await drive(2 * 16000 - 300, 1, 600, "forwards over the next lap's end (32 km)");
      const runs = (await evs()).filter(e => /^run:(start|end)/.test(e));
      t.check("loop: no run reset / no trip end on the way", !runs.length, JSON.stringify(runs));
    });

    // ── 1c½. CAUGHT ON FOOT BESIDE HER OWN CAR (the car between her and the road): the officer walks round it, never through it or into its
    //  seat; she goes round it to the cruiser too; and on an upright phone both are in the picture while they talk ──
    if (want("beside")) await step("beside", async () => {
      await home();
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(5); }
      if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("quiet"), true)`); await t.frames(10); }
      if (await g(`L3.state`) !== "playing") await g(`(L3.setState("playing"), true)`);
      await g(`(() => { const c = ctx.car, p = ctx.world.road.point(5000, 5.25, {}); c.place(p.x, p.z, ctx.world.road.at(5000).h); c.s = 5000; c.d = 5.25; ctx.world.prebuild(5000); ctx.cam.snap(); return true; })()`);
      await t.frames(20);
      const at = await g(`(() => { const p = ctx.world.road.point(5000, 7.4, {}); return { x: p.x, z: p.z, h: ctx.car.h }; })()`);
      await g(`(ctx.law.arrest(["JAYWALKING"], { foot: true, onFoot: true, x: ${at.x}, z: ${at.z}, h: ${at.h} }), true)`);
      const rows = [];
      for (let i = 0; i < 140 && (i < 3 || await t.L(`__lulu3d.state`) === "lawArrest"); i++) {
        await t.frames(4);
        const q = await g(`(() => { const c = ctx.car, s = Math.sin(c.h), k = Math.cos(c.h), who = {}; ctx.scene.traverse(o => { const key = o.visible && o.userData && o.userData.personKey; if (!key) return;
          const n = /^lulu/i.test(key) ? "lulu" : key === "copPerson" ? "cop" : ""; if (!n || Math.hypot(o.position.x - c.pos.x, o.position.z - c.pos.z) > 15) return;
          const dx = o.position.x - c.pos.x, dz = o.position.z - c.pos.z, v = o.position.clone(); v.y = 1.2; v.project(ctx.camera); who[n] = [+(dx * k - dz * s).toFixed(2), +(dx * s + dz * k).toFixed(2), +v.x.toFixed(2)]; });
          who.talk = !!document.querySelector("#dialog.open"); return who; })()`);
        rows.push(q);
      }
      const inCar = p => p && Math.abs(p[0]) < 0.9 && Math.abs(p[1]) < 2.1, talk1 = rows.filter(r => r.talk && r.cop && r.lulu);
      t.check(`beside her car: the officer never walks through it (${rows.filter(r => r.cop).length} looks)`, rows.filter(r => r.cop).length > 10 && !rows.some(r => inCar(r.cop)), JSON.stringify(rows.filter(r => inCar(r.cop)).slice(0, 4)));
      t.check("…nor does she, on the way to the cruiser", !rows.some(r => inCar(r.lulu)), JSON.stringify(rows.filter(r => inCar(r.lulu)).slice(0, 4)));
      t.check("…and both are in the picture while they talk (upright)", talk1.length > 3 && talk1.slice(2).every(r => Math.abs(r.cop[2]) < 0.95 && Math.abs(r.lulu[2]) < 0.95), JSON.stringify(talk1.slice(0, 12)));
      if (!await talk(CELL, "beside: booked")) return;
      await t.L(`document.querySelector("#lawBail") && document.querySelector("#lawBail").click()`); await t.frames(20);
    });

    // ── 1d. HUMAN PACE: in her car in Midwood, sitting in the cell + the court a while before tapping ──
    if (want("slow")) await step("slow", async () => {
      await home();
      await g(`(ctx.foot.end("test"), true)`); await t.frames(5);
      if (await g(`L3.state`) !== "playing") await g(`(L3.setState("playing"), true)`);
      await t.L(`window.__ev.length = 0; window.__states.length = 0`);
      await g(`ctx.law.arrest(["RECKLESS ENDANGERMENT"])`);
      if (!await t.until(`__lulu3d.state === "lawArrest"`, "slow: the arrest", 20000)) return;
      if (!await talk(CELL, "slow: booked")) return;
      const T0 = await g(`ctx.time`);
      await t.until(`__lulu3d.ctx.time > ${T0} + 90`, "slow: 90 s in the cell", 600000);
      console.log("   slow in cell:", JSON.stringify(await where()));
      await g(`(${D}.FORCE.verdict = "dismissed", true)`);
      await t.L(`document.querySelector("#lawCourtBtn").click()`);
      await t.until(`__lulu3d.state === "lawCourt"`, "slow: to court", 30000);
      const T1 = await g(`ctx.time`);
      await t.until(`__lulu3d.ctx.time > ${T1} + 60`, "slow: a minute at the bench", 600000);
      if (!await talk(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "slow: the trial → out", /^(?!.*(💰|Plea|plea|[Bb]ribe|costs)).*/)) return;
      console.log("   slow after:", JSON.stringify(await where()), (await states()).join(","));
      await outCheck("slow → dismissed", "court");
    });
}
