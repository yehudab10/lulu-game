// Two real pages in one group on the local relay, at SCHLEP-X, both with their own hands (scripts/tests3d/moonfriend*.js): one asks at the tower, the other answers in 👯, one goes up, the other goes in by herself.
// Up to liftoff everything runs by the real clock they share; after that each page's own flight is stepped by hand (ridelib.js), nothing in it is skipped.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), MOON = require("./moonwlib.js");
const FR = "ctx.space.after.debug.Friends", F = `${FR}.F`, on = "ctx.space.debug.Orbit.debug.RD.on", MW = "ctx.space.debug.Moon.debug.Ways", SH = "ctx.space.debug.Moon.debug.M.Shared", ST = `${SH}.sharedDebug.ST`, FAR = 24000;
const S2 = { totalCoins: 60000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, S3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, world: { homeStart: { starts: 3, drives: 3 } } } };
const Q = port => `&space=1&moon=1&enable=pickup,unstuck,onegame,multiplayer,accounts,party,openworld,friends,together,space,roadster,atmos,town,world,feel,foot,interiors,homes,careers,phone,law&mpurl=${encodeURIComponent(`ws://127.0.0.1:${port}`)}`, nap = ms => new Promise(q => setTimeout(q, ms));
/** One page with its hands: P (game, L, until, frames) + M (moonwlib) + K (ridelib) */
const hands = P => { const t = { page: P.page, game: P.game, L: P.L, frames: P.frames, until: async (c, n, ms) => { if (!(await P.until(c, n, ms))) throw new Error(`${P.label}: never: ${n}`); } }, M = MOON(t); return Object.assign(P, { t, M, K: M.K }); };
const T0 = Date.now(), at = s => console.log(`     ${Math.round((Date.now() - T0) / 1000)} s ${s}`);
/** → { A, B, relay, code, uid, close } ; o.moon 0: the friend's game knows no moon */
async function open(t, port, o = {}) {
  process.env.MOON = "1"; process.env.ACCT_FAST = "1"; const relay = await startRelay(port); delete process.env.MOON; delete process.env.ACCT_FAST; setWallCap(4 * 60000);
  const A = hands(hostPage(t)), W = { A, B: null, relay, async close() { if (W.B) { t.check("the friend's page: no errors", !W.B.errors.length, W.B.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); if (!W.B.closed) try { await W.B.page.close(); } catch (e) { /* gone */ } } relay.kill(); } };
  await A.t.until(`["title", "playing", "footRun"].includes(ctx.state)`, "the page"); await ready(A); await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await A.t.until(`["playing", "footRun"].includes(ctx.state)`, "A plays", 120000); await A.game(`(ctx.party.hostRoam(), true)`); await A.t.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "A: out in the world", 120000);
  W.code = await A.game(`ctx.party.code`); W.uid = await A.game(`ctx.party.uid`); const B = W.B = hands(await guestPage(t, "friend", Object.assign({}, S2, { mpName: "Dovi", selectedSkin: "blue", luluHair: "#C0392B" }), `${o.moon === 0 ? Q(port).replace("&moon=1", "&moon=0") : Q(port)}&party=${W.code}&with=${W.uid}`, { width: 640, height: 360 }, S3));
  await ready(B); await B.t.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state)`, "the friend joins", 240000); await B.game(`ctx.party.uid`).then(u => { W.fid = u; }); at("in one group"); await site(A, 0); await site(B, 1); await rich(A); return W;
}
/** The relay's switches as on the real one; no waiting between lines */
async function ready(P) { await P.t.until(`!!(window.__lulu3d && ctx.space && ctx.space.debug)`, "the game", 180000); await P.L(`import("./js/features/multiplayer/worldclock.js").then(m => (m.config(true), true))`); await P.game(`(ctx.space.debug.Ways.debug.X.quick = true, ctx.space.clock.force.rest = false, true)`); await P.L(`import("./js/features/foot/bubbles.js").then(m => { window.__spB = m.updateBubbles; window.__spStick = [0, 0]; window.__spHold = false; window.__spFps = 30; return true; })`); }
/** On her feet by the tower */
async function site(P, i) {
  await P.game(`(() => { ctx.G.invT = 1e9; if (ctx.law && ctx.law.hold) ctx.law.hold(36000); ctx.traffic.config.enabled = false; ctx.traffic.clear(); if (ctx.space.site.built() && ctx.state === "footRun") return true; const S0 = 10245, q = ctx.world.highway.point(S0, -5.2, {}); ctx.car.place(q.x, q.z, q.h); ctx.car.s = S0; ctx.car.d = -5.2; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; if (ctx.world.prebuild) ctx.world.prebuild(S0); return true; })()`); await P.t.until(`ctx.space.site.built() && !!ctx.space.debug.Site.siteDebug.R.ship`, "the site", 300000);
  await P.game(`(() => { const q = ctx.space.frame().w(${56 + i * 2}, 0, -50); if (ctx.state === "footRun") { ctx.foot.pos.x = q.x; ctx.foot.pos.z = q.z; } else ctx.foot.start("parked", { at: { x: q.x, z: q.z }, noIntro: true }); return true; })()`); await P.t.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot", 60000); await P.t.until(`!!ctx.space.debug.Ways.debug.LD.m`, "the people there", 90000);
}
/** A rocket of her own */
const rich = P => P.game(`(Object.assign(ctx.space.debug.Ways.debug.S, { own: 1, hull: "mint", nose: "bow", name: "Mint", late: 0, days: 5 }), true)`);
const coins = P => P.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
/** What is hers, and where she is */
const see = P => P.game(`(() => { const s = ctx.space.debug.Moon.debug.S, r = ${on}, m = r && r.moon && r.moon.on ? r.moon : null; return { st: ctx.state, phase: r && r.phase, to: r && r.to, way: r && r.way, on: !!m, now: s.now && JSON.parse(JSON.stringify(s.now)), tk: s.w.tk && s.w.tk.way, fr: s.w.fr, n: s.n, flag: s.w.flag, ways: s.w.ways, last: ctx.space.debug.Ways.debug.S.last, up: ctx.space.debug.Ways.debug.S.up }; })()`);
/** A word at the site: an offer of ours, as she would press it. → its promise's name on the page */
const offer = (P, src, id) => P.game(`(() => { const o = ${src}.find(o => o.id === "${id}"); if (!o) return false; window.__offer = 0; Promise.resolve(o.act()).then(() => { window.__offer = 1; }, e => { window.__offer = String(e); }); return true; })()`);
/** 👯 in her phone, and one row of it */
const row = async (P, id) => { await P.game(`(ctx.phone.openPhone(), ctx.phone._dbg.openApp("owparty"), true)`); await P.t.until(`!!document.getElementById("${id}")`, `👯 › ${id}`, 20000); await P.L(`(document.getElementById("${id}").click(), true)`); await nap(200); await P.game(`(ctx.phone.isOpen && ctx.phone.closePhone(), true)`); };
/** A asks at the tower, B says yes in 👯, A goes on; B stands there */
async function asked(W, t, { answer = true } = {}) {
  const { A, B } = W; if (!(await offer(A, `ctx.space.ways.offers("tower")`, "ask"))) throw new Error("nothing to ask at the tower"); await B.t.until(`!!ctx.group.offerNow()`, "the friend sees it", 20000); if (!answer) return;
  await row(B, "msJoin"); await A.t.until(`(o => !o || o.ins.length >= 2)(ctx.group.offerNow())`, "the yes gets there", 20000); if (await A.game(`!!ctx.group.offerNow()`)) await row(A, "msGo"); await A.t.until(`${FR}.near().length === 1`, "she stands by the tower", 40000);
}
/** Straps shut, as they come */
const strap = P => P.game(`(r => { if (r && r.phase === "straps") r.shut.fill(1); return 1; })(${on})`);
/** Both in their straps, until both are off the ground and nobody's clock waits any more */
async function liftoff(L, T = 26) { for (let i = 0; i < 500; i++) { const q = []; for (const P of L) { await strap(P); q.push(await P.game(`${on} ? ${on}.T : 99`)); } if (q.every(x => x > T)) return true; await nap(q.some(x => x < 0) ? 200 : 400); } throw new Error("never off the ground"); }
module.exports = { open, ready, site, rich, coins, see, offer, row, asked, strap, liftoff, hands, nap, at, Q, S2, S3, FR, F, on, MW, SH, ST, FAR };
