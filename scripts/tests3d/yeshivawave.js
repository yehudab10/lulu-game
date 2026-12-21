// 🎓👀 THE WAVE, SEEN BY EVERYONE (ci/yeshivawave — the owner: "every single aspect is multiplayer viewable"): two real
// pages on the LOCAL relay. A walks into the yeshiva and lets her own wave run out (the mashgiach, the hum back); then B
// walks in. On A's screen the room reacts to B — the hush, heads up then buried, the hum down, the mashgiach walks over
// to B (not to A, and A gets no question), then it hums back — timed from B's world-clock stamp (one reliable
// `ywave` event per entry: features/yeshiva/room.js › shareWave / guestWave). B's own wave runs as before.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 28000 + (process.pid % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = `&enable=multiplayer,town,foot,law,atmos,seasons&mpurl=${encodeURIComponent(URL)}`;
const R = `window.__interiors.room`;

/** Into the town's yeshiva on page P (host or guest): a cruise, online, Lakewood, on foot at the door, in. */
async function inside(P, who) {
  const g = P.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await P.until(`__lulu3d.state === "playing"`, `${who}: a run`, 120000)) return false;
  if (!await P.until(`ctx.mp._debug.connected`, `${who}: online (EVERYONE)`, 60000)) return false;
  await g(`(ctx.seasons.debug.season("none"), ctx.yeshiva.debug.force.hour = 13, ctx.yeshiva.debug.force.lunch = false, true)`);
  await g(`(ctx.town.load("lakewood"), true)`);
  if (!await P.until(`ctx.town.loaded("lakewood")`, `${who}: Lakewood loads`, 120000)) return false;
  await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
  if (!await P.until(`ctx.town.active && ctx.town.id === "lakewood" && !ctx.town.transitioning`, `${who}: in Lakewood`, 30000)) return false;
  await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
  if (!await P.until(`ctx.state === "footRun"`, `${who}: on foot`, 30000)) return false;
  await g(`(() => { const sp = ctx.yeshiva.spot(); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
  await P.frames(6);
  await g(`ctx.yeshiva.enter()`);
  return P.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "yeshiva"`, `${who}: inside the yeshiva`, 60000);
}

module.exports = {
  name: "yeshivawave",
  viewport: { width: 640, height: 360 },
  query: Q,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid", convictions: 0, wanted: [] },
  async run(t) {
    const relay = await startRelay(PORT);
    setWallCap(10 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("yeshivawave threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const p of pages) { try { await p.page.close(); } catch (e) { } } relay.kill(); }
  },
};

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  const room = expr => g(`(() => { const r = ${R}; return ${expr}; })()`);
  // ── A walks in and lets her own wave run out ──
  if (!await inside(A, "A")) return;
  await room(`(r.lulu.obj.position.set(0.5, 0, -27), r.vel.set(0, 0, 0), true)`);
  await g(`(ctx.yeshiva.debug.force.answer = 1, true)`);
  await A.until(`${R}.busy || __lulu3d.ctx.dialogOpen`, "A: the mashgiach asks HER first", 40000);
  for (let i = 0; i < 40 && await room(`r.busy || ctx.dialogOpen`); i++) await t.tap(0);
  await g(`(ctx.yeshiva.debug.force.answer = null, true)`);
  if (!await A.until(`${R}.data.V.settled && !${R}.busy && !__lulu3d.ctx.dialogOpen`, "A: her own wave settles", 30000)) return;
  // the crowd calms back down before the newcomer
  await A.until(`${R}.data.V.stats.buried + ${R}.data.V.stats.staring < 20`, "A: the room back at its books", 60000);
  t.check("A: a wrong town's / copy's event is ignored", await g(`!ctx.yeshiva.debug.guestWave({ r: "", z: "midwood", t0: Math.round(ctx.worldClock.now()) }) && !ctx.yeshiva.debug.guestWave({ r: "x", z: "lakewood", t0: Math.round(ctx.worldClock.now()) }) && !${R}.data.V.guest`));
  t.check("A: an old one (> 18 s) is ignored", await g(`!ctx.yeshiva.debug.guestWave({ r: "", z: "lakewood", t0: Math.round(ctx.worldClock.now()) - 30000 }) && !${R}.data.V.guest`));
  const before = await room(`({ x: r.byId.mash.p.obj.position.x, z: r.byId.mash.p.obj.position.z })`);

  // ── B walks in ──
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend", convictions: 0, wanted: [] }, Q, { width: 640, height: 360 });
  pages.push(B);
  if (!await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 180000)) return;
  await B.game(`(() => { const o = ctx.mp.event; window.__ys = []; ctx.mp.event = (k, d) => { window.__ys.push([k, d]); return o(k, d); }; return true; })()`);
  if (!await inside(B, "B")) return;
  t.check("B: her own wave runs (beat ≥ 1) and she sent ONE ywave", await B.until(`${R}.data.V.beat >= 1 && window.__ys.filter(e => e[0] === "ywave").length === 1`, "B: own wave + the event", 20000));
  const sent = await B.game(`(window.__ys.find(e => e[0] === "ywave") || [])[1] || null`);
  t.check(`…the event says where + when (${JSON.stringify(sent)})`, !!sent && sent.z === "lakewood" && sent.r === "" && Number.isFinite(sent.t0));

  // ── on A's screen: the room reacts to B ──
  const got = await A.until(`${R}.data.V.guests >= 1`, "A: B's wave arrives", 60000);
  t.check("A: the room starts reacting to the newcomer", got);
  if (!got) return;
  const t0 = await room(`r.data.V.lastGuest.t0`);
  t.check(`A: timed from B's world-clock stamp, not from arrival (${t0} vs ${sent && sent.t0})`, !!sent && t0 === sent.t0);
  // (both at once: heads are up the moment she steps in, the hush follows a breath later — a quick relay was looked at between the two)
  const big = await A.until(`${R}.data.V.stats.staring + ${R}.data.V.stats.buried >= 80 && ctx.yeshiva.debug.hum() < 0.6`, "A: heads up / buried for B", 40000);
  const v = await room(`({ st: r.data.V.stats.staring, bu: r.data.V.stats.buried, hum: ctx.yeshiva.debug.hum(), beat: r.data.V.lastGuest.beat })`);
  t.check(`A: the whole room reacts (${v.st} staring + ${v.bu} buried ≥ 80) and the hum drops (${v.hum.toFixed(2)})`, big && v.hum < 0.6);
  t.check("A: the mashgiach walks over to B", await A.until(`${R}.data.V.lastGuest.beat >= 4`, "A: the mashgiach reaches the newcomer", 60000));
  const m = await room(`({ x: r.byId.mash.p.obj.position.x, z: r.byId.mash.p.obj.position.z, fx: r.data.V.lastGuest.focus.x, fz: r.data.V.lastGuest.focus.z, lx: r.lulu.obj.position.x, lz: r.lulu.obj.position.z })`);
  const dB = Math.hypot(m.x - m.fx, m.z - m.fz), dA = Math.hypot(m.x - m.lx, m.z - m.lz);
  t.check(`…to B, not to A (${dB.toFixed(1)} m from B, ${dA.toFixed(1)} m from A; he started at ${before.x.toFixed(1)},${before.z.toFixed(1)})`, dB < 3.2 && dA > dB);
  t.check("A gets no question (only the walker's is hers)", await g(`!${R}.busy && !ctx.dialogOpen`));
  t.check("A: …and it hums back", await A.until(`!${R}.data.V.guest && ${R}.data.V.settled && ctx.yeshiva.debug.hum() > 0.6`, "A: the room settles after B", 90000));
  t.check("A: once per entry (one wave for B)", await room(`r.data.V.guests === 1`));
  t.check("A: still inside, nothing paid", await g(`ctx.state === "interior"`));
  t.check("B: no page errors", B.errors.length === 0, B.errors.slice(0, 3).join(" | "));
}
