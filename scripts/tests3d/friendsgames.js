// 👯 WITH FRIENDS = THE SAME GAME, STAGE 2 (ci/friends-stage2, roadmap 25; the owner: "it puts them in the highway when it
// should just teleport… instead of them losing progress") — the old lobby games (🏁 race, 🏡 road trip, 🪙 gelt dash,
// 🚓 cop tag) used to throw the whole group into a separate party run on a highway grid: hearts reset, the run's coins
// gone, and a brand-new run from home afterwards. Now they are world games on everyone's OWN run. Two real pages against
// the LOCAL relay (never production):
//   KEEP      A mid-run in Lakewood (2 hearts, 37 coins) hosts; B joins (a teleport). A asks for a 🏁 race from 👯 →
//             an invitation (B's answer: hop in); it starts → STILL both their own runs (same run, hearts, coins, town)
//   END       both cross the line → the scoreboard; nobody moved, no lobby, no new run; the group still roaming
//   GAMES     🚓 cop tag (a bump passes the cop), 🪙 gelt dash (a grab counts once), 🏡 road trip (in together = a win
//             for everyone, no coins) — each on the same runs
//   BACK      B far off when a race starts → lined up behind A; when it's over 📱 offers ↩️ Back where I was → B is back
//   OLDER     a friend on an older copy (no x.g2) → the four aren't offered ("ask them to reload")
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 35000 + (process.pid % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=party,openworld,foot,town,phone,friends,places,law,streets&mpurl=${encodeURIComponent(url)}`;

module.exports = {
  name: "friendsgames",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 200, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("friendsgames threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const QUIET = `(ctx.traffic.clear(), ctx.traffic.config.enabled = false, ctx.law && ctx.law.hold && ctx.law.hold(900), true)`;
const RUN = `({ mode: ctx.G.mode, startS: ctx.G.startS, runTime: +ctx.G.runTime.toFixed(1), hearts: ctx.G.hearts, coins: ctx.G.coins, town: ctx.town.id, state: ctx.state, x: +ctx.car.pos.x.toFixed(1), z: +ctx.car.pos.z.toFixed(1), act: ctx.party.activity && ctx.party.activity.k })`;
const G_ = `(ctx.openworld.game || {})`;
// (her run's coins may only GROW: a win with friends pays 20 — openworld's rule)
const same = (r0, r1) => r1.mode === "cruise" && r1.startS === r0.startS && r1.runTime >= r0.runTime && r1.hearts === r0.hearts && r1.coins >= r0.coins && r1.town === r0.town;

/** A asks for game k from 👯, B hops in, A starts it now → both at "go" (→ the game number, or 0). */
async function startGame(t, A, B, k) {
  await A.game(`(ctx.phone && ctx.phone.isOpen && ctx.phone.closePhone(), true)`);
  await B.game(`(ctx.phone && ctx.phone.isOpen && ctx.phone.closePhone(), true)`);
  await A.until(`!${G_}.ph || ${G_}.ph === "done" || ${G_}.ph === "off"`, `A: the last game is over (${k})`, 30000);
  await A.until(`ctx.state === "playing"`, `A: driving (${k})`, 30000);
  const why = await A.game(`ctx.group.vote.propose(${JSON.stringify(k)})`);
  t.check(`👯 › ${k}: A asks — an invitation, nothing starts yet`, why === "", why);
  if (why) return 0;
  if (!await B.until(`${G_}.k === ${JSON.stringify(k)} && ${G_}.ph === "in"`, `B: the ${k} invitation arrives`, 30000)) return 0;
  const yes = await B.game(`ctx.group.vote.yes()`);
  if (!yes) t.check(`B: hops in (${k})`, false, JSON.stringify(await B.game(`({ g: ${G_}, me: ctx.party.uid, sent: ctx.openworld.debug.CL.optSent })`)));
  // (everyone in → it launches at once)
  await A.until(`(${G_}.ph === "in" && ${G_}.ps.length === 2) || ${G_}.ph === "go"`, `A: B is in (${k})`, 30000);
  const n = await A.game(`${G_}.n`);
  if (await A.game(`${G_}.ph === "in"`)) await A.game(`(ctx.openworld.debug.claim("owgo", ${n}), true)`);
  const go = await A.until(`${G_}.ph === "go"`, `A: ${k} is on`, 30000) && await B.until(`${G_}.ph === "go" && ${G_}.n === ${n}`, `B: ${k} is on`, 30000);
  return go ? n : 0;
}

async function body(t, pages) {
  const A = hostPage(t);
  await A.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`ctx.state === "playing" || ctx.state === "footRun"`, "A: her run starts", 120000)) return;
  await A.game(`(() => { if (ctx.foot.active) { const p = ctx.foot.pos; ctx.foot.drive({ own: true, x: p.x, z: p.z, h: ctx.foot.facing || 0 }); } return true; })()`);
  await A.until(`ctx.state === "playing"`, "A: driving", 30000);
  await A.game(QUIET);
  await A.game(`(ctx.town.load("lakewood"), true)`);
  await A.until(`ctx.town.loaded("lakewood")`, "A: Lakewood's models", 120000);
  await A.game(`(ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 }), true)`);
  if (!await A.until(`ctx.town.active && ctx.town.id === "lakewood"`, "A: in Lakewood", 60000)) return;
  await A.game(`(ctx.G.hearts = 2, ctx.G.coins = 37, ctx.car.vx = ctx.car.vz = 0, ctx.car.vF = 0, true)`);
  await A.game(`(ctx.party.hostRoam(), true)`);
  if (!await A.until(`ctx.party.active && ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam"`, "A: the group is up", 120000)) return;
  const code = await A.game(`ctx.party.code`), au = await A.game(`ctx.party.uid`);

  const B = await guestPage(t, "B", { totalCoins: 50, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await B.until(`ctx.state === "playing" || ctx.state === "footRun"`, "B: her run starts", 120000)) return;
  await B.game(QUIET);
  await B.game(`(ctx.party.join(${JSON.stringify(code)}, { with: ${JSON.stringify(au)} }), true)`);
  if (!await B.until(`ctx.party.active && ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam"`, "B: in the group", 120000)) return;
  if (!await B.until(`ctx.town.active && ctx.town.id === "lakewood" && ctx.state === "playing"`, "B: taken to A (Lakewood)", 120000)) return;
  await B.game(QUIET);
  const bu = await B.game(`ctx.party.uid`);
  await A.until(`!!(ctx.party.remoteCar(${JSON.stringify(bu)}) || {}).shown`, "A: B's car is drawn", 60000);
  await B.until(`!!(ctx.party.remoteCar(${JSON.stringify(au)}) || {}).shown`, "B: A's car is drawn", 60000);
  await B.game(`(ctx.G.hearts = 1, ctx.G.coins = 12, true)`);

  // ── OLDER: a friend whose copy doesn't know the world versions → not offered ──
  const old = await A.game(`(() => { const p = ctx.party.peer(${JSON.stringify(bu)}); const k = p.x.g2; p.x.g2 = 0; const why = ctx.openworld.start("race"); p.x.g2 = k; return why; })()`);
  t.check("a friend on an older copy (no g2) → the race isn't offered (ask them to reload)", /older version/.test(old || ""), String(old));
  t.check("…and the old pins / kugel games still are", (await A.game(`ctx.openworld.debug.getG && !ctx.openworld.debug.getG()`)) !== false);

  // ── KEEP: 🏁 a race from 👯 — both stay on their own runs ──
  const a0 = await A.game(RUN), b0 = await B.game(RUN);
  for (const P of [A, B]) await P.L(`import("./js/core/ctx.js").then(m => { const c = m.ctx, H = window.__held = { n: 0, max: 0, at: null }; m.hook("prerender", () => { const G = c.openworld.game; if (!G || G.k !== "race" || G.ph !== "go" || !(c.party.clock() < G.t0)) return;
    if (H.at == null) H.at = c.party.clock(); if (c.party.clock() - H.at < 700) return; H.n++; H.max = Math.max(H.max, Math.hypot(c.car.vx, c.car.vz)); }); })`);      // (0.7 s to come to a stand)
  const n1 = await startGame(t, A, B, "race");
  t.check("🏁 the race starts (A asked, B hopped in)", !!n1);
  if (n1) {
    await A.frames(30);
    // (both standing: "the same spot" below is asked seconds later, and a car still rolling would be somewhere else by then)
    for (const P of [A, B]) await P.game(`(ctx.car.vx = ctx.car.vz = 0, ctx.car.vF = 0, ctx.car.speed = 0, true)`);
    const a1 = await A.game(RUN), b1 = await B.game(RUN);
    t.check("…A is STILL on her own run: same run, 2 hearts, 37 coins, Lakewood (no party run, no grid)", same(a0, a1) && a1.act === "roam" && a1.state === "playing", JSON.stringify([a0, a1]));
    t.check("…B too: her own run, 1 heart, 12 coins", same(b0, b1) && b1.act === "roam", JSON.stringify([b0, b1]));
    const g = await A.game(G_);
    t.check("…the finish is out in Lakewood, ≥ 200 m away", !!g.pin && Math.hypot(g.pin.x - a1.x, g.pin.z - a1.z) > 200, JSON.stringify(g.pin));
    // (before GO they're held on the spot: the brake alone is reverse at a standstill, and both rolled back out of town)
    // (each page notes it itself, every frame from the start: on a slow machine the three seconds were over before the test had asked once)
    await A.until(`ctx.party.clock() > ${G_}.t0`, "A: GO", 30000);
    const held = await Promise.all([A, B].map(P => P.L(`window.__held`)));
    t.check("3-2-1: both cars stand still until GO", held.every(h => h && h.n >= 2 && h.max < 0.5), JSON.stringify(held));
    await A.until(`ctx.party.clock() > ${G_}.t0 + 300`, "A: past GO", 30000);
    await A.game(`(ctx.openworld.debug.claim("owf", ${n1}, Math.round(ctx.party.clock())), true)`);
    await B.game(`(ctx.openworld.debug.claim("owf", ${n1}, Math.round(ctx.party.clock())), true)`);
    const done = await A.until(`${G_}.ph === "done"`, "A: the race is over", 30000) && await B.until(`${G_}.ph === "done"`, "B: the race is over", 30000);
    t.check("END: both over the line → the race is over", done);
    await A.frames(30);
    const a2 = await A.game(RUN), b2 = await B.game(RUN);
    t.check("…and A carries on right there: same run, hearts, coins, town, spot (no lobby, no new run)", same(a0, a2) && a2.act === "roam" && Math.hypot(a2.x - a1.x, a2.z - a1.z) < 5, JSON.stringify([a1, a2]));
    t.check("…B too", same(b0, b2) && b2.act === "roam" && Math.hypot(b2.x - b1.x, b2.z - b1.z) < 5, JSON.stringify([b1, b2]));
    const title = await A.game(`ctx.openworld.debug.CL.lastTitle || ""`);
    t.check("…the scoreboard says who won", /won the race/.test(title), title);
  }

  // ── 🚓 cop tag: a bump passes the cop ──
  const n2 = await startGame(t, A, B, "tag");
  if (n2) {
    const g = await A.game(G_);
    const cop = g.it, other = cop === au ? bu : au, P = cop === au ? A : B;
    await A.until(`ctx.party.clock() > ${G_}.guard + 200`, "A: the cop's lights are warm", 30000);
    await P.game(`(ctx.openworld.debug.claim("owt", ${n2}, ${g.itN}, ${JSON.stringify(other)}), true)`);
    t.check("🚓 cop tag: a bump passes the cop to the other one", await A.until(`${G_}.it === ${JSON.stringify(other)} && ${G_}.itN === 1`, "A: the cop changed", 30000));
    await A.game(`ctx.openworld.end()`);
    await A.until(`${G_}.ph === "done"`, "A: tag over", 30000);
    t.check("…ended: still both on their own runs", same(a0, await A.game(RUN)) && same(b0, await B.game(RUN)));
  }

  // ── 🪙 gelt dash: a grab counts once ──
  const n3 = await startGame(t, A, B, "dash");
  if (n3) {
    const g = await A.game(G_);
    t.check("🪙 gelt dash: gelt scattered over Lakewood's streets", g.spots && g.spots.length >= 5, JSON.stringify(g.spots && g.spots.length));
    await A.until(`ctx.party.clock() > ${G_}.t0 + 300`, "A: past GO (dash)", 30000);
    await A.game(`(ctx.openworld.debug.claim("owc", ${n3}, 0), true)`);
    await B.game(`(ctx.openworld.debug.claim("owc", ${n3}, 0), ctx.openworld.debug.claim("owc", ${n3}, 1), true)`);
    await A.until(`Object.keys(${G_}.got || {}).length === 2`, "A: two pieces taken", 30000);
    const got = await A.game(`${G_}.got`);
    t.check("…the first grab of a piece is the one that counts (A got #0, B #1)", got[0] === au && got[1] === bu, JSON.stringify(got));
    await A.game(`ctx.openworld.end()`);
    await A.until(`${G_}.ph === "done"`, "A: dash over", 30000);
  }

  // ── 🏡 road trip: in together = everyone's win, no coins ──
  const n4 = await startGame(t, A, B, "trip");
  if (n4) {
    const w0 = await A.game(`JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins`);
    await A.until(`ctx.party.clock() > ${G_}.t0 + 300`, "A: past GO (trip)", 30000);
    await A.game(`(ctx.openworld.debug.claim("owf", ${n4}, Math.round(ctx.party.clock())), true)`);
    await B.game(`(ctx.openworld.debug.claim("owf", ${n4}, Math.round(ctx.party.clock())), true)`);
    await A.until(`${G_}.ph === "done"`, "A: the trip is over", 30000);
    await A.frames(20);
    const title = await A.game(`ctx.openworld.debug.CL.lastTitle || ""`);
    t.check("🏡 road trip: both in together → \"Everyone got there together\"", /together/.test(title), title);
    await A.frames(60);
    t.check("…a together win pays no coins (golden rule 5)", (await A.game(`JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins`)) === w0);
  }

  // ── BACK: B far off when a race starts → lined up behind A, then ↩️ back where she was ──
  await B.game(`(ctx.phone && ctx.phone.isOpen && ctx.phone.closePhone(), true)`);
  const far = await B.game(`(() => { const c = ctx.car, pl = ctx.town.plan; let best = null, bd = 0; for (const st of pl.STREETS) { if (st.axis !== "ns" && st.axis !== "ew") continue; for (let a = st.a0 + 12; a < st.a1 - 12; a += 20) { const lx = st.axis === "ns" ? st.c - 1.75 : a, lz = st.axis === "ns" ? a : st.c + 1.75; const w = pl.world(lx, lz, {}); const d = Math.hypot(w.x - c.pos.x, w.z - c.pos.z); if (d > bd && d < 600) { bd = d; best = { x: w.x, z: w.z, h: st.axis === "ns" ? pl.wh(0) : pl.wh(Math.PI / 2) }; } } } if (!best) return null; c.place(best.x, best.z, best.h); c.vx = c.vz = 0; c.vF = 0; if (ctx.cam) ctx.cam.snap(); return { x: best.x, z: best.z, d: bd }; })()`);
  t.check("B drives off across Lakewood (> 250 m from A)", !!far && far.d > 250, JSON.stringify(far));
  await B.frames(20);
  const n5 = far && await startGame(t, A, B, "race");
  if (n5) {
    const lined = await B.until(`Math.hypot(ctx.car.pos.x - ${far.x.toFixed(1)}, ctx.car.pos.z - ${far.z.toFixed(1)}) > 150`, "B: lined up behind A", 30000);
    t.check("…a race A starts lines B up behind A (she opted in)", lined);
    await A.game(`ctx.openworld.end()`);
    await B.until(`${G_}.ph === "done"`, "B: the race is over", 30000);
    await B.until(`ctx.state === "playing"`, "B: driving after the race", 30000);
    await B.frames(20);
    const can = await B.game(`ctx.openworld.canGoBack`);
    t.check("BACK: B's 📱 offers ↩️ Back where I was", can);
    const row = await B.L(`!!document.getElementById("owGoBack")`);
    t.check("…on the results card", row || !(await B.game(`ctx.phone.isOpen`)));
    await B.game(`(ctx.phone && ctx.phone.isOpen && ctx.phone.closePhone(), true)`);
    await B.frames(10);
    await B.game(`ctx.openworld.back()`);
    const back = await B.until(`ctx.state === "playing" && Math.hypot(ctx.car.pos.x - ${far.x.toFixed(1)}, ctx.car.pos.z - ${far.z.toFixed(1)}) < 12`, "B: back where she was", 30000);
    t.check("…→ B is back where she was, on her own run", back && same(b0, await B.game(RUN)));
    t.check("…once (nothing more to go back to)", !(await B.game(`ctx.openworld.canGoBack`)));
  }
  t.check("the group is still together and roaming at the end", (await A.game(`ctx.group.roaming && ctx.group.size === 2`)) && (await B.game(`ctx.group.roaming`)));
}
