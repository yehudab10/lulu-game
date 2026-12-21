// 🐐👀 KUGEL ACRES, SEEN BY ANOTHER PLAYER (features/farm, golden rule 11) — two pages against the LOCAL relay (never
// production), strangers in the EVERYONE room, both on foot at the farm.
//   HERD   the herd is the world clock's: both screens compute the same plan for every animal (0 messages)
//   PET    A pats the donkey → on B's screen the donkey answers (one small "farm" event; a second pat right after sends none)
//   FEED   A takes a handful → on B's screen the sheep come to A
//   PEN    A's hens are in the pen on B's screen, A's name on the gate; B's on A's (once each, on arriving)
//   COST   a handful of messages for the whole visit
//   AWAY   both take a username; A's pen goes to the relay (one row); while A is here B sees it ONCE (live, in the big
//          pen); A leaves → B still sees "A's pen" — her hens by name — in a neighbour's pen, from the relay
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 29000 + ((process.pid + 11) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,farm,foot,useit,world,atmos&mpurl=${encodeURIComponent(url)}`;
const MP = `ctx.mp._debug`, LV = `ctx.farm.debug.live`;
const S0 = 16000 + 4650;
const SAVE2 = name => ({ totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: name });
const SAVE3 = { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } };

module.exports = {
  name: "farmmp",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: SAVE2("Farm Girl A"),
  save3d: SAVE3,
  async run(t) {
    process.env.ACCT_FAST = "1"; process.env.FARMPENS_CFG = '{"changeGapMs":0}';      // (the local relay: no waiting between changes)
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("farmmp threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const p of pages) {
        t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await p.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const stand = (P, x, z) => P.game(`(() => { const sp = ${LV}.L.spot, w = ctx.farm.debug.local(sp, ${x}, ${z}, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); return true; })()`);
const useSpot = (P, short) => P.game(`(() => { const s = ${LV}.SPOTS.find(s => s.short === ${JSON.stringify(short)}), p = s.pos(); if (!p) return null; const l = s.label(); s.act(); return l; })()`);
/** Onto the farm's lot on foot. `pen`: buy this many chicks first (days ago, so they're hens). */
async function toFarm(P, label, x, hens = 0) {
  await P.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await P.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, `${label}: a run starts`)) return false;
  await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.foot.active && ctx.foot.end && ctx.foot.end("test"), true)`);
  await P.frames(3);
  if (await P.game(`L3.state`) !== "playing") { await P.game(`(L3.setState("playing"), true)`); await P.frames(3); }
  if (hens) await P.game(`(() => { const V = ${LV}; V.L.force.day = 40000; V.L.force.rest = false; for (let i = 0; i < ${hens}; i++) V.buyAnimal("chick"); V.L.force.day = 40005; return true; })()`);
  await P.game(`(() => { const s = ${S0} - 12 + ${x}, p = ctx.world.road.point(s, 16, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 16; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild && ctx.world.prebuild(s); ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
  if (!await P.until(`!!__lulu3d.ctx.farm.debug.live.L.herd`, `${label}: the living farm`, 90000)) return false;
  await P.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
  return P.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, `${label}: on foot`, 20000);
}

async function body(t, pages) {
  const A = hostPage(t);
  A.game = t.game;
  if (!await toFarm(A, "A", 0, 2)) return;
  const tA0 = await A.game(`ctx.time || 0`);      // (A's visit starts: her pen share's "at most one a minute" counts from here)
  const B = await guestPage(t, "B", SAVE2("Farm Girl B"), Q(URL), undefined, SAVE3);
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  if (!await toFarm(B, "B", 6, 1)) return;
  await stand(A, -14, 4); await stand(B, -12, 5);
  await A.until(`${MP}.connected`, "A: online"); await B.until(`${MP}.connected`, "B: online");
  if (!t.check("A and B see each other at the farm", await A.until(`Object.values(${MP}.peers).some(p => p.onScreen)`, "A sees B", 90000) && await B.until(`Object.values(${MP}.peers).some(p => p.onScreen)`, "B sees A", 90000))) return;

  // (the relay's sky may be at any hour: keep the herd out in its yards for the checks below)
  for (const P of [A, B]) await P.game(`(${LV}.L.herd.force = "out", true)`);
  for (const P of [A, B]) await P.until(`__lulu3d.ctx.farm.debug.live.L.herd.list.every(a => !a.inside && !a.way)`, "the herd is out", 240000);
  // HERD: the shared clock, the same plan
  const on = [await A.game(`!!(ctx.mp.worldSky && ctx.mp.worldSky.on())`), await B.game(`!!(ctx.mp.worldSky && ctx.mp.worldSky.on())`)];
  const plan = P => P.page.evaluate(() => import("./js/features/farm/herd.js").then(M => __lulu3d.ctx.farm.debug.live.L.herd.list.map(a => { const p = M.planAt(a, 123456.7, {}); return [Math.round(p.x * 100), Math.round(p.z * 100), p.pose]; })));
  const pa = await plan(A), pb = await plan(B);
  t.check("HERD: both screens compute the same plan for all 31 animals (nothing sent)", pa.length === 31 && JSON.stringify(pa) === JSON.stringify(pb));
  const clk = async P => P.page.evaluate(() => import("./js/features/farm/herd.js").then(M => M.herdClock()));
  const ca = await clk(A), cb = await clk(B);
  t.check("HERD: …on the same clock (the relay's world clock)", !on[0] || !on[1] || Math.abs(ca - cb) < 3, `sky ${on} · ${ca.toFixed(1)} vs ${cb.toFixed(1)}`);

  // PEN: each sees the other's animals in the pen, her name on the gate
  await stand(A, -14.2, 4.2); await stand(B, -12.2, 5.2); await A.frames(20); await B.frames(20);
  const penB = await B.until(`__lulu3d.ctx.farm.debug.live.L.guests.size === 1 && __lulu3d.ctx.farm.debug.live.L.pen && __lulu3d.ctx.farm.debug.live.L.pen.list.filter(a => a.def.guest).length === 2`, "B: A's two hens in the pen", 60000);
  const penA = await A.until(`__lulu3d.ctx.farm.debug.live.L.guests.size === 1 && __lulu3d.ctx.farm.debug.live.L.pen && __lulu3d.ctx.farm.debug.live.L.pen.list.filter(a => a.def.guest).length === 1`, "A: B's hen in the pen", 60000);
  const gate = await B.game(`(() => { const L = ${LV}.L, G = [...L.guests.values()][0]; return { name: G && G.name, plate: !!(L.plate && L.plate.visible), kinds: G && G.list.map(a => a.kind).join(), mine: L.pen.list.filter(a => a.def.mine).length }; })()`);
  t.check("PEN: A's hens are in the pen on B's screen, beside B's own; A's on B's — and the gate's board names her", penB && penA && gate.plate && gate.kinds === "hen,hen" && gate.mine === 1 && !!gate.name, JSON.stringify(gate));

  // PET: A pats the donkey → B's donkey answers
  const at = await A.game(`(() => { const a = ${LV}.L.herd.list[1]; return { x: a.cur.x, z: a.cur.z }; })()`);
  await stand(A, at.x - 1.6, at.z); await A.frames(4);
  await A.game(`(${LV}.L.shareAt = -99, true)`);
  const lab = await A.game(`(${LV}.petIt(${LV}.L.herd.list[1]), "FEIVEL")`);
  t.check("PET: A pats Feivel → on B's screen he answers (hearts)", /FEIVEL/.test(lab || "") && await B.until(`__lulu3d.ctx.farm.debug.live.L.herd.list[1].petT > 0`, "B: the donkey answers", 20000), String(lab));
  await A.until(`!__lulu3d.ctx.farm.debug.live.L.busy`, "A: the pat ends", 8000);
  const sent0 = await A.game(`${LV}.L.sent || 0`);
  await A.game(`(${LV}.petIt(${LV}.L.herd.list[1]), true)`); await A.until(`!__lulu3d.ctx.farm.debug.live.L.busy`, "A: the second pat ends", 8000);
  t.check("PET: a second pat right after sends nothing more (one event per while)", (await A.game(`${LV}.L.sent || 0`)) === sent0, `${sent0}`);

  // FEED: A takes a handful at the sheep fence → B's sheep come to A
  await A.game(`(${LV}.L.shareAt = -99, true)`);
  await stand(A, -6.6, 9.2); await A.frames(4);
  await useSpot(A, "FEED"); await A.until(`!__lulu3d.ctx.farm.debug.live.L.busy`, "A: the handful", 6000);
  // (A walks into the sheep yard and stands among them — the plan is the clock's, so wherever they are right now)
  const mid = await A.game(`(() => { const l = ${LV}.L.herd.list.filter(a => a.def.yard === "sheep"); const x = l.reduce((n, a) => n + a.cur.x, 0) / l.length, z = l.reduce((n, a) => n + a.cur.z, 0) / l.length; const p = { x: Math.max(-50, Math.min(-20.5, x)), z: Math.max(-20, Math.min(4, z)) }; for (const [ox, oz] of [[-40, -12], [-31, -2], [-44.5, 0], [-26, -15.5], [-34, -20], [-22.7, 4]]) { const d = Math.hypot(p.x - ox, p.z - oz); if (d < 3.2) { p.x = ox + (d > 0.1 ? (p.x - ox) / d : 1) * 3.2; p.z = oz + (d > 0.1 ? (p.z - oz) / d : 0) * 3.2; } } return p; })()`);     // (never staged inside the rock / the spool)
  await stand(A, mid.x, mid.z); await A.frames(6);
  console.log('   mid', JSON.stringify(mid), JSON.stringify(await A.game(`[${LV}.L.me.x, ${LV}.L.me.z, ${LV}.L.herd.list.filter(a => a.def.yard === "sheep").map(a => [Math.round(a.cur.x), Math.round(a.cur.z), a.inside ? 1 : 0])]`)));
  t.check("FEED: B's screen knows A holds feed", await B.until(`__lulu3d.ctx.farm.debug.live.L.feeders.length === 1`, "B: A is a feeder", 20000));
  const dist = () => B.game(`(() => { const L = ${LV}.L, f = L.feeders[0]; if (!f) return null; const sp = L.spot, c = Math.cos(sp.rot), s = Math.sin(sp.rot), dx = f.peer.drawnX - sp.x, dz = f.peer.drawnZ - sp.z, ax = dx * c - dz * s, az = dx * s + dz * c; const d = L.herd.list.filter(a => a.def.yard === "sheep").map(a => Math.hypot(a.cur.x - ax, a.cur.z - az)); return { mean: d.reduce((n, v) => n + v, 0) / d.length, near: d.filter(v => v < 3.2).length, n: d.length, a: [Math.round(ax), Math.round(az)], sh: L.herd.list.filter(a => a.def.yard === "sheep").map(a => [Math.round(a.cur.x), Math.round(a.cur.z), a.inside ? 1 : 0]) }; })()`);
  await B.frames(10);
  const d0 = await dist();
  await B.frames(260);
  const d1 = await dist();
  t.check("FEED: …and on B's screen the sheep yard comes to A (more of them round her, the yard closer)", !!d0 && !!d1 && d1.near >= Math.max(2, d0.near) && d1.mean < d0.mean - 0.8, `${JSON.stringify(d0)} → ${JSON.stringify(d1)} · ${await B.game(`String(ctx.farm.debug.F.err || "") + " busy:" + ctx.farm.debug.live.L.busy + " dlg:" + ctx.dialogOpen + " st:" + L3.state`)} · A ${await A.game(`String(ctx.farm.debug.F.err || "")`)}`);

  // COST
  const cost = [await A.game(`${LV}.L.sent || 0`), await B.game(`${LV}.L.sent || 0`)];
  // (A answers a newcomer's pen with hers — at most one a MINUTE of her game time (live.js › sharePen). A loaded machine's
  //  visit can run past a minute of A's clock while B boots: then one more pen share is the game's own rule, not a leak.)
  const minA = Math.floor(((await A.game(`ctx.time || 0`)) - tA0) / 60);
  t.check(`COST: the whole visit took a handful of messages (A ≤ 5 + a pen a minute past the first: ${minA}, B ≤ 3)`, cost[0] <= 5 + minA && cost[1] <= 3, cost.join(" / "));
  // a picture of the two of them among the sheep (FARM_SHOTS=1 → 3d/docs/qa/farm-two-players.png)
  await stand(B, mid.x + 1.7, mid.z + 0.9); await B.frames(40); await A.frames(60);
  await t.shot("farmmp");
  if (process.env.FARM_SHOTS) { const path = require("path"); await t.page.screenshot({ path: path.join(__dirname, "..", "..", "3d", "docs", "qa", "farm-two-players.png") }); }

  // AWAY: her pen is there when she isn't (the relay's /farm/pen + /farm/pens, server/farmpens.mjs on the LOCAL relay).
  // (B is the one who goes home; A — the page that stays — is the visitor.)
  const tag = 100 + Math.floor(Math.random() * 899), UA = "Sunny_Kugel" + tag, UB = "Zippy_Babka" + tag;
  const na = await A.game(`ctx.accounts.setName("${UA}")`), nb = await B.game(`ctx.accounts.setName("${UB}")`);
  t.check("AWAY: both take a username on the local relay", na.ok === true && nb.ok === true, JSON.stringify([na, nb]));
  const NBQ = `(() => { const N = ${LV}.NB; return { us: N.slots.map(s => s.u).join(), an: N.slots.map(s => s.herd.list.map(a => a.def.species + ":" + a.def.name).join("+")).join("|"), boards: N.slots.filter(s => s.board && s.board.parent).length }; })()`;
  const pub = P => P.game(`(() => { const V = ${LV}; V.PENS.sentAt = -1e12; return V.publish(); })()`);
  // (the checks above live on a pretend day; the relay only takes real ones — her hens were bought five real days ago)
  for (const P of [A, B]) await P.game(`(() => { const V = ${LV}, d = V.R.dayNo(new Date()); V.S.list.forEach(a => { a.d = d - 5; }); V.L.force.day = d; return true; })()`);
  const said = await pub(B); await pub(A);
  t.check("AWAY: B's pen goes to the relay as one row (kind, name index, day — nothing typed)", said === true && /^c\d\.\d+$/.test(await B.game(`${LV}.PENS.sentW`)), JSON.stringify(await B.game(`${LV}.PENS.log.slice(-2)`)));
  await A.until(`Object.values(${MP}.peers).some(p => p.name === "${UB}")`, "A knows B by her username", 40000);
  await A.game(`(() => { const V = ${LV}; V.PENS.at = -1e12; return V.askRelay().then(() => true); })()`);
  const live = await A.game(NBQ), got = await A.game(`${LV}.PENS.pens.map(p => p.u).join()`);
  t.check("AWAY: the relay tells A about B's pen (never A's own) — and while B is HERE it is drawn once, live in the big pen", got === UB && live.us === "" && await A.game(`${LV}.L.pen.list.some(a => a.def.guest)`), JSON.stringify([got, live]));
  // B goes home
  try { await B.page.close(); } catch (e) { }
  const gone = await A.until(`(() => { const N = __lulu3d.ctx.farm.debug.live.NB; return N.slots.length === 1 && N.slots[0].u === "${UB}"; })()`, "B's pen is still there", 120000);
  const away = await A.game(NBQ);
  t.check("AWAY: B has left — A still sees \"" + UB + "'s pen\": her hen by its name, her name on the board; nothing of hers in the big pen any more", gone && away.boards === 1 && /^chicken:\w+$/.test(away.an) && !(await A.game(`!!(${LV}.L.pen && ${LV}.L.pen.list.some(a => a.def.guest))`)), JSON.stringify(away));
  if (process.env.FARM_SHOTS) {
    const path = require("path");
    await A.game(`(() => { const V = ${LV}, sp = V.L.spot, w = ctx.farm.debug.local(sp, 9.6, -33.6, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.lulu.obj.rotation.y = Math.PI; if (F.camYaw != null) F.camYaw = Math.PI; if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
    await A.frames(60);
    await t.page.screenshot({ path: path.join(__dirname, "..", "..", "3d", "docs", "qa", "farm-pens-away.png") });
  }

}
