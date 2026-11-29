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
const want = k => !ONLY.length || ONLY.includes(k);

module.exports = {
  name: "arrestfix",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=world,foot,day,town,decor,law,places,homes,cars,impound,phone,streets,roadevents" + (ONLINE ? `,multiplayer,openworld,party&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}` : ""),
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
      await g(`ctx.law.arrest(["RECKLESS ENDANGERMENT"])`);
      if (!await t.until(`__lulu3d.state === "lawArrest"`, "car: the arrest", 20000)) return;
      if (!await toCourt("car", "dismissed")) { console.log("   states:", (await states()).join(","), JSON.stringify(await where())); return; }
      console.log("   after:", JSON.stringify(await where()), (await states()).join(","));
      console.log("   events:", (await evs()).join(" | "));
      await outCheck("car → dismissed", "court");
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
      await t.page.reload();
      await t.until(`!!(window.__lulu3d && __lulu3d.ctx && __lulu3d.state)`, "reload: the game boots again", 120000);
      await t.L(`import("./js/core/ctx.js").then(m => { window.__ev = []; window.__states = []; m.on("state", e => __states.push(e.to)); for (const n of ["town:enter", "town:leave", "law:arrest", "law:verdict", "places:out", "run:start", "run:end"]) m.on(n, e => __ev.push(n + ":" + JSON.stringify(e || {}).slice(0, 140))); })`);
      await t.until(`__lulu3d.state === "lawJail"`, "reload: back in the cell", 60000);
      console.log("   reload back:", JSON.stringify(await where()), JSON.stringify(await g(`ctx.civic && ctx.civic.place`)));
      await g(`(${D}.FORCE.quietCourt = true, ${D}.FORCE.verdict = "dismissed", true)`);
      if (!await talk(CELL, "reload: the cell menu")) return;
      await t.L(`document.querySelector("#lawCourtBtn").click()`);
      await t.until(`__lulu3d.state === "lawCourt"`, "reload: to court", 30000);
      await talk(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "reload: the trial → out", /^(?!.*(💰|Plea|plea|[Bb]ribe|costs)).*/);
      await t.frames(30);
      console.log("   reload after:", JSON.stringify(await where()), (await states()).join(","));
      console.log("   events:", (await evs()).join(" | "));
      await t.shot("arrestfix-reload-out");
      await outCheck("reload → dismissed", "court");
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
