// 🚔 ci/arrestfix — partners2's LEAVER step alone (a court after the partner closed the app ends on the title / the highway, not the courthouse door). Was: 🔗 PARTNERS IN CRIME, part 2 (features/law/crew.js) — two real pages in one party, the LOCAL relay (never production):
//   BREAK OUT TOGETHER  both in the cell vote 🏃 → each picks her own (easier) lock; one makes it, one doesn't →
//                       the one outside ✋ SPRINGS her from the precinct door → both out as fugitives
//   BAIL A FRIEND OUT   one caught alone: the other pays HER OWN coins at the desk → out on bail (still wanted), the
//                       prisoner's wallet untouched; a hacked friend's lowball bail is refused
//   A LEAVER            a partner closes the app mid-cell → the other carries on alone (the court clock runs)
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const path = require("path");
const W = require("../lib/qawatch.js");
const { startRelay, guestPage, hostPage, setWallCap, waitOn } = require("../lib/party3d.js");
let relay = null;
const PORT = 28000 + (process.pid % 20000);
const Q0 = `&enable=party,foot,town,atmos,openworld&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const D = `ctx.law._dbg`, CR = `ctx.law.crew`;
const SHOTS = path.join(__dirname, "..", "..", "smoke-shots");

module.exports = {
  name: "arrestparty",
  fast: false,     // (two pages on the relay keep a REAL performance.now — the party clock is built on it — and this file's flow trips on
                   //  a real-millisecond guard (e.g. the emote spam guard after the auto 👋) under the fast clock: the old clock)
  viewport: { width: 1280, height: 720 },
  query: Q0,
  save2d: { totalCoins: 900, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(10 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("partners2 threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of guests) {
        if (!g.closed) t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

async function body(t, guests) {
  const g = t.game, Hp = hostPage(t);
  await t.game(`L3.startRun({ mode: "cruise", quick: true })`);     // (▶ PLAY first, then 📱 👯 › Play with a friend — the title has no Friends tile any more)
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "▶ PLAY: her run starts", 120000);
  await t.game(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return;
  const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`);
  const A = await guestPage(t, "guest", { totalCoins: 700, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${Q0}&party=${code}&with=${hostUid}`);
  guests.push(A);
  if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "guest joins Free Roam", 240000)) return;
  const guestUid = await A.game(`ctx.party.uid`), GU = JSON.stringify(guestUid);
  const both = [Hp, A];
  const all = fn => Promise.all(both.map(fn));
  await all(p => p.game(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(99999), ${D}.FORCE.quietCourt = true,
      window.__noBust = setInterval(() => { const L = ${D}.L; if (L.chase) L.chase.bust = 0; }, 10), true)`));
  const coins = p => p.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  const chase = (p, why) => p.game(`(${D}.L.grace = 0, ctx.law.startChase(${JSON.stringify(why)}, { msg: "🚨" }))`);
  const CELL = `ctx.law._dbg.jail && ctx.law._dbg.jail() && ctx.law._dbg.jail().phase === "cell" && !!document.querySelector("#lawEsc")`;
  const talk = async (p, untilCode, label, max = 400) => {
    // (wall-clock caps too: on a page that has stopped drawing each `frames(3)` below waits its full minute — 400 of those
    //  is the job that "hangs" on CI. On the old clock a CI machine steps these two pages at ~1 frame a second, so a slow
    //  walk to the cell is NOT a hang: it gives up after 3 min without one new frame, or 25 min in all, and says where.)
    const t0 = Date.now(), f0 = await p.game(`L3.frames`);
    let fLast = f0, tLast = t0;
    for (let i = 0; i < max; i++) {
      if (await p.game(untilCode)) return true;
      const fNow = await p.game(`L3.frames`);
      if (fNow !== fLast) { fLast = fNow; tLast = Date.now(); }
      if (Date.now() - tLast > 3 * 60000 || Date.now() - t0 > 25 * 60000) { t.check(`${p.label}: ${label}`, false, `gave up: ${Date.now() - tLast > 3 * 60000 ? "the page drew no frame for 3 min" : "25 min"} (${i} presses, ${fNow - f0} frames drawn) · state ` + await p.game(`ctx.state + (ctx.paused ? " paused" : "") + (document.hidden ? " HIDDEN" : "")`)); return false; }
      const opts = await p.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
      if (opts.length) {
        const idx = opts.findIndex(o => !/💰|Plea|plea|[Bb]ribe|costs/.test(o));
        await p.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${Math.max(0, idx)}].click()`);
        await p.frames(3); continue;
      }
      // (never into a card: the cell's buttons are the player's choices — only a dialog or a skippable beat)
      if (await p.L(`!!document.querySelector("#dialog.open") || !document.querySelector("#screen") || document.querySelector("#screen").classList.contains("hidden")`)) await p.page.keyboard.press("Enter");
      await p.frames(3);
    }
    t.check(`${p.label}: ${label}`, false, "never reached: " + untilCode + " · state " + await p.game(`ctx.state`));
    return false;
  };
  // both in Lakewood, cars in front of the precinct, a few metres apart
  for (const p of both) {
    await p.game(`(ctx.town.load("lakewood"), true)`);
    if (!await p.until(`ctx.town.loaded("lakewood")`, `${p.label}: Lakewood's models`, 120000)) return;
    // (setup, not what this file tests: enter() can be refused for a moment — a run still starting, a beat on screen. CI
    //  once sat 800 frames in "playing" with no town. Asked up to 3 times, 20 s each; a failure says what enter() answered.)
    const IN = `ctx.town.active && ctx.town.id === "lakewood" && !!ctx.civic.spot("precinct")`, ans = [];
    let inTown = false;
    for (let k = 0; k < 3 && !inTown; k++) {
      ans.push(await p.game(`(() => { if (${IN}) return "in"; try { return String(ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })) + " @" + ctx.state; } catch (e) { return "threw " + e.message; } })()`));
      inTown = await waitOn(p.page, IN, 20000);
    }
    if (!inTown) { t.check(`${p.label}: in Lakewood`, false, "enter() answered " + JSON.stringify(ans) + " · " + await p.game(`JSON.stringify({ state: ctx.state, town: ctx.town.active && ctx.town.id, loaded: ctx.town.loaded("lakewood"), precinct: !!ctx.civic.spot("precinct"), dialog: !!ctx.dialogOpen, paused: !!ctx.paused })`)); return; }
  }
  const carAt = (p, dist, side) => p.game(`(() => { if (ctx.foot.active) ctx.foot.end("test"); if (ctx.state !== "playing") L3.setState("playing"); const sp = ctx.civic.spot("precinct"); const car = ctx.car;
      const x = sp.x + sp.nx * ${dist} + sp.ux * ${side}, z = sp.z + sp.nz * ${dist} + sp.uz * ${side}; car.place(x, z, Math.atan2(sp.ux, sp.uz)); car.vx = car.vz = 0;
      const n = ctx.world.road.nearest(x, z, car.s, {}); car.s = n.s; car.d = n.d; ctx.cam.snap(); return true; })()`);
  const caughtTogether = async (label) => {
    await carAt(Hp, 14, 0); await carAt(A, 14, 9);
    await all(p => p.frames(20));
    await all(p => p.game(`(() => { const L = ${D}.L; if (L.chase) ctx.law.standDown("test"); if (L.fug) ctx.law.clearHeat("", { lowKey: false }); L.units.length = 0; return true; })()`));
    await all(p => p.frames(10));
    await chase(Hp, "GRAND THEFT MINIVAN"); await chase(A, "GRAND THEFT MINIVAN");
    for (const p of both) if (!await p.until(`!!${CR}.current() && ${CR}.current().phase === "wanted"`, `${label}: ${p.label} partners`, 60000)) return false;
    await all(p => p.game(`ctx.law.arrest(["GRAND THEFT MINIVAN"], { skipCinematic: true })`));
    // (each holds her court clock while the other's page catches up — a CI box can run one page far slower)
    const ok = await Promise.all([Hp, A].map(p => talk(p, CELL, `${label}: ${p.label} → the cell`).then(r => r && p.game(`(ctx.law._dbg.jail().courtT = 600, true)`))));
    if (!ok.every(Boolean)) return false;
    for (const [p, o] of [[Hp, guestUid], [A, hostUid]]) if (!await p.until(`${CR}.debug.cell().includes(${JSON.stringify(o)})`, `${label}: ${p.label} sees her cellmate`, 60000)) return false;
    return true;
  };

  await Hp.game(`(() => { window.__lg = []; const L3 = window.__lulu3d; import("./js/core/ctx.js").then(m => { for (const n of ["state", "run:start", "run:end", "town:leave", "town:enter", "places:out", "places:fallback", "party:status"]) m.on(n, e => { const c = L3.ctx; __lg.push(n + " " + JSON.stringify(n === "state" ? { from: e.from, to: e.to } : e || {}).slice(0, 120) + " | place " + JSON.stringify(c.civic && c.civic.place) + " live " + c.law._dbg.run.live + " mode " + c.G.mode); }); }); return true; })()`);
  // ── A LEAVER mid-cell: caught together, then the guest closes the app → the host carries on alone ──
  await all(p => p.game(`(() => { ctx.law.clearHeat("", { lowKey: false }); return true; })()`));
  if (!await caughtTogether("leaver")) return;
  await W.install(t);
  const c0 = await g(`ctx.law._dbg.jail().courtT`);
  A.closed = true;
  await A.page.close();
  if (!await Hp.until(`${CR}.debug.cell().length === 0`, "host: the leaver's gone from the cell", 60000)) return;
  await Hp.frames(60);
  t.check("…the court clock still runs (nobody's stuck waiting)", (await g(`ctx.law._dbg.jail().courtT`)) < c0);
  await g(`(ctx.law._dbg.jail().courtT = 1, ${D}.FORCE.verdict = "dismissed", true)`);
  if (!await Hp.until(`ctx.state === "lawCourt"`, "host: the court clock runs out → court", 30000)) return;
  const ok = await talk(Hp, `ctx.state === "footRun"`, "host: court alone → out");
  console.log("   LOG:\n     " + (await Hp.L(`window.__lg.join("\\n     ")`)));
  console.log("   END:", JSON.stringify(await g(`({ st: ctx.state, town: ctx.town.active ? ctx.town.id : "HWY", live: ctx.law._dbg.run.live, mode: ctx.G.mode, party: !!(ctx.party && ctx.party.active) })`)));
  t.check("host: court alone → out of the courthouse door in Lakewood", ok && await g(`ctx.town.active && ctx.town.id === "lakewood"`));
}
