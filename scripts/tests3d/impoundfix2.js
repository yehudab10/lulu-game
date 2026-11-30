// 💬🔩 ci/impoundfix (e) — SOMEONE KEEPS BRUNO TALKING. Two players online (the LOCAL relay, never production) at
// Lakewood's impound: A's car is held, she squeezes in through the loose panel; B (no car held) stands outside the fence
// by Bruno's booth and ✋ chats him up → on A's screen Bruno walks over to the fence and talks (his light on the
// front-right corner, the back of the lot dark). Then Bruno chases A: B, a stranger, only gets his line; B as a FRIEND
// (the same party) gets her own chase — AIDING AND ABETTING — which law's crew rules join. On a phone viewport.
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 37) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,impound,cars,town,foot,law,places,cityhall,community,phone,world&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`, D = "ctx.impound.debug";

module.exports = {
  name: "impoundfix2",
  viewport: { width: 844, height: 390 },
  query: Q(URL),
  save2d: { totalCoins: 600, cruiseUnlocked: true, ownedSkins: ["pink", "purple"], selectedSkin: "pink", mpName: "Kugel Kid", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("impoundfix2 threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};

async function into(P, label) {
  await P.game(`(ctx.town.load("lakewood"), ctx.civic.load(), true)`);
  if (!await P.until(`ctx.town.loaded("lakewood")`, `${label}: Lakewood's models`, 120000)) return false;
  await P.game(`(() => { if (ctx.town.active) return true; return ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 }); })()`);
  return P.until(`ctx.town.active && ctx.town.id === "lakewood" && !!ctx.civic.spot("impound")`, `${label}: in Lakewood`, 60000);
}
const onFootBy = (P, label, f) => P.game(`(() => { const sp = ctx.civic.spot("impound"); if (ctx.foot.active) ctx.foot.end("test"); ctx.car.place(sp.x + sp.nx * 7, sp.z + sp.nz * 7, Math.atan2(-sp.nx, -sp.nz)); ctx.car.vx = ctx.car.vz = 0; const n = ctx.world.road.nearest(ctx.car.pos.x, ctx.car.pos.z, ctx.car.s, {}); ctx.car.s = n.s; ctx.car.d = n.d; ctx.foot.start("droveOff", { noIntro: true, drivable: true }); return true; })()`)
  .then(() => P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, `${label}: on foot`, 8000));

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "A: a run starts")) return;
  await g(`(ctx.cars.debug.S.migrated || ctx.cars.debug.migrate(), true)`);
  if (!await into(A, "A")) return;
  if (!await A.until(`${S}.connected`, "A: online", 90000)) return;
  const B = await guestPage(t, "B", { totalCoins: 50, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }, Q(URL), { width: 844, height: 390 });
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "B: a run starts");
  await B.until(`${S}.connected`, "B: online", 90000);
  if (!await into(B, "B")) return;

  // A: her car's held; she squeezes in (unseen for the test — the chat's effect is what's measured)
  await onFootBy(A, "A");
  await g(`(ctx.cars.leaveAt("purple", { kind: "impound", town: "lakewood", why: "tow" }), ${D}.SAVE.tries = null, ${D}.SAVE.chaseDay = "", true)`);
  await A.frames(30);
  await g(`(() => { const p = ctx.impound.panel(), sp = ctx.civic.spot("impound"), F = ctx.foot.debug.F; F.pos.x = p.x + sp.nx * 1.2; F.pos.z = p.z + sp.nz * 1.2; F.vel.set(0, 0, 0); return true; })()`);
  await A.frames(10);
  await g(`ctx.impound.breakIn()`);
  if (!await A.until(`!!${D}.BR.run && !${D}.BR.run.sq`, "A: in through the panel", 8000)) return;
  await g(`(${D}.BR.force.seen = false, true)`);
  // B: outside the fence by the booth, no car held — Bruno + the lot stand for her too, and the ✋ is there
  await onFootBy(B, "B");
  const chatAt = await g(`(() => { const A2 = ${D}.brk; return A2.at(${5.6 + 1.0}, ${4.55}); })()`);
  await B.game(`(() => { const F = ctx.foot.debug.F; F.pos.x = ${chatAt.x}; F.pos.z = ${chatAt.z}; F.vel.set(0, 0, 0); return true; })()`);
  await B.frames(40);
  t.check("B (no car held) by the lot: Bruno and the lot stand on her screen too", await B.game(`!!${D}.BR.built && !!${D}.BR.guard`));
  const lbl = await B.game(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : ""; })()`);
  t.check(`B: ✋ ${lbl || "(nothing)"} — "Chat up Bruno through the fence" (another player's near)`, /Chat up Bruno/.test(lbl), lbl);
  await B.game(`(() => { const pr = ctx.foot.debug.interactables(); if (pr && pr.kind === "spot") pr.ent.act(); else ${D}.brk.startChat(); return true; })()`);
  // A: Bruno goes over to the fence and talks
  const chat = await A.until(`${D}.BR.phase === "chat"`, "A: Bruno's chatting at the fence (B kept him talking)", 20000);
  if (chat) {
    await A.frames(90);
    const dark = await g(`(() => { const A2 = ${D}.brk, B2 = ${D}.BR; B2.force.seen = null; const p = A2.at(-3, -3.5), r = A2.seen(p.x, p.z, false); B2.force.seen = false; return r; })()`);
    t.check("A: while he talks, the back of the lot (her car's side) is dark", dark === false, String(dark));
  }
  // Bruno chases A within the window → B, a stranger: only his line
  await g(`(${D}.BR.force.seen = "guard", ${D}.BR.run.grace = 0, true)`);
  await A.until(`${D}.log.some(e => e.ev === "breakin" && e.phase === "chase")`, "A: seen twice → the chase", 20000);
  await B.until(`${D}.IM.log.some(e => e.ev === "breakin" && e.phase === "aid")`, "B hears it", 20000);
  t.check("B (a stranger): Bruno's line, no chase of her own", await B.game(`${D}.IM.log.some(e => e.ev === "breakin" && e.phase === "aid" && e.friend === false) && !ctx.foot.chasing`));
  // again, with B as a friend (the same party): B gets her own chase for AIDING AND ABETTING
  await g(`(${D}.BR.force = {}, ctx.foot.dropChase && ctx.foot.dropChase(), true)`);
  await A.frames(60);
  if (!(await g(`ctx.state === "footRun"`))) return;
  await g(`(ctx.cars.leaveAt("purple", { kind: "impound", town: "lakewood", why: "tow" }), ${D}.SAVE.tries = null, true)`);
  await g(`(() => { const p = ctx.impound.panel(), sp = ctx.civic.spot("impound"), F = ctx.foot.debug.F; F.pos.x = p.x + sp.nx * 1.2; F.pos.z = p.z + sp.nz * 1.2; F.vel.set(0, 0, 0); return true; })()`);
  await A.frames(10);
  await g(`ctx.impound.breakIn()`);
  if (!await A.until(`!!${D}.BR.run && !${D}.BR.run.sq`, "A: in again", 8000)) return;
  await B.game(`(${D}.BR.force.friend = true, ${D}.BR.chatUntil = 0, ${D}.brk.startChat(), true)`);
  await A.until(`${D}.BR.phase === "chat"`, "A: Bruno's chatting again", 20000);
  await g(`(${D}.BR.force.seen = "guard", ${D}.BR.run.grace = 0, true)`);
  const n0 = await g(`${D}.log.filter(e => e.ev === "breakin" && e.phase === "chase").length`);
  await A.until(`${D}.log.filter(e => e.ev === "breakin" && e.phase === "chase").length > ${n0}`, "A: chased again", 20000);
  const aided = await B.until(`ctx.foot.chasing`, "B (a friend who kept him talking): a cop's after her too", 20000);
  t.check("…for AIDING AND ABETTING (A SANDWICH CONVERSATION)", aided && await B.game(`(F => !!(F && F.chase && (F.chase.charges || []).some(c => /AIDING/.test(c))))(ctx.foot.debug.F)`));
  await g(`(${D}.BR.force = {}, true)`);
}
