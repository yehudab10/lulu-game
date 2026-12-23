// 🚁👀 HOCH AIR, SEEN BY ANOTHER PLAYER (features/chopper/show.js) — two pages against the LOCAL relay (never production), strangers in the EVERYONE
// room. No new message: B's foot code carries the seat (d.f[3] = 3640 + how high it is), and A's screen draws the helicopter round B's copy.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null; const PORT = 29000 + ((process.pid + 19) % 20000), URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,chopper,foot,town,useit,world,law&mpurl=${encodeURIComponent(url)}`, S = `ctx.mp._debug`, SHOW = `ctx.chopper.debug.show.debug || ctx.chopper.debug.show`;
const SAVE2 = name => ({ totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink", mpName: name }), SAVE3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
module.exports = {
  name: "chopperfriends", viewport: { width: 844, height: 390 }, query: Q(URL), save2d: SAVE2("Stands Below"), save3d: SAVE3,
  async run(t) {
    relay = await startRelay(PORT); setWallCap(6 * 60000); const pages = [];
    try { await body(t, pages); } catch (e) { t.check("chopperfriends threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } } relay.kill(); }
  },
};
async function into(P, label, x, z) {
  await P.game(`(L3.startRun({ mode: "cruise", quick: true }), ctx.town.load("midwood"), true)`); if (!await P.until(`__lulu3d.ctx.town.loaded("midwood") && (__lulu3d.state === "playing" || __lulu3d.state === "footRun")`, `${label}: Midwood's models`, 120000)) return false;
  await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, ctx.chopper.debug.C.force.shut = false, ctx.chopper.debug.C.force.storm = false, ctx.foot.end && ctx.foot.end("test"), ctx.town.active ? ctx.town.leave("reset") : 0, L3.setState("playing"), ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }))`);
  if (!await P.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, `${label}: in Midwood`, 60000)) return false; await P.game(`(ctx.foot.start("droveOff"), true)`);
  if (!await P.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk" && !!__lulu3d.ctx.chopper.site()`, `${label}: on foot`, 20000)) return false;
  return P.game(`(() => { const w = ctx.chopper.site().w(${x}, 0, ${z}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); return true; })()`);
}
async function body(t, pages) {
  const A = hostPage(t); A.game = t.game; if (!await into(A, "A", -2, 16)) return; const B = await guestPage(t, "B", SAVE2("Goes Up"), Q(URL), undefined, SAVE3); pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000); if (!await into(B, "B", -5, 10)) return; await A.until(`${S}.connected`, "A: online"); await B.until(`${S}.connected`, "B: online");
  if (!t.check("A sees B by the desk", await A.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "A sees B", 60000))) return;
  t.check("B books once around", await B.game(`ctx.chopper.book("round").then(r => r === "")`)); await B.until(`ctx.chopper.phase === "fly"`, "B is up", 60000);
  t.check("on A's screen there is a helicopter with B in it, up in the air", await A.until(`(D => { const p = [...D.P.values()][0]; return !!p && p.y > 11; })(${SHOW})`, "A sees it fly", 30000));
  const V = await A.game(`(D => { const [who, p] = [...D.P.entries()][0], V = p.heli.obj.position.constructor; let near = 99; who.traverse(o => { if (o.isMesh && o.visible) { const q = o.getWorldPosition(new V()); near = Math.min(near, q.distanceTo(p.heli.obj.position.clone().setY(p.y + 1.6))); } }); return { y: p.y, near, code: Object.values(${S}.peers).find(q => q.f).f.slice(0, 4), msgs: 0 }; })(${SHOW})`); t.check("…she sits in it, not on the sidewalk under it", V.near < 3 && V.code[3] >= 3640 && V.code[3] < 3670, JSON.stringify(V));
  await A.game(`(() => { const p = [...(${SHOW}).P.values()][0].heli.obj.position, c = ctx.camera; window.__pin = () => { const q = [...(${SHOW}).P.values()][0]; if (q) { c.position.set(q.heli.obj.position.x + 9, q.heli.obj.position.y + 4, q.heli.obj.position.z + 9); c.lookAt(q.heli.obj.position.x, q.heli.obj.position.y + 1.6, q.heli.obj.position.z); c.updateMatrixWorld(); } }; return true; })()`); await t.L(`import("./js/core/ctx.js").then(m => m.hook("prerender", () => window.__pin && window.__pin(), -200))`); await A.frames(20); await t.shot("seen"); await t.L(`(window.__pin = null, true)`);
  await B.game(`(ctx.foot.debug.F.script.abort("test"), ctx.foot.debug.F.script = null, ctx.foot.debug.F.phase = "walk", true)`); t.check("B is out: it's gone on A's screen, and B stands there again", await A.until(`(${SHOW}).P.size === 0`, "gone", 20000));
  // together: B books again, A goes along on the stool
  await B.game(`(() => { const w = ctx.chopper.site().w(-5, 0, 10), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); return true; })()`); await A.game(`(() => { const w = ctx.chopper.site().w(-3, 0, 11), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); return true; })()`);
  t.check("B books again", await B.game(`ctx.chopper.book("round").then(r => r === "")`)); t.check("A's ✋ says: go along with her", await A.until(`!!ctx.chopper.debug.calling() && /Go along with/.test((ctx.foot.debug.interactables() || {}).label || "")`, "the call", 15000)); t.check("A gets in", await A.game(`ctx.chopper.debug.goAlong()`));
  await A.until(`ctx.chopper.phase === "fly"`, "A is up", 60000); await A.frames(90); const T2 = await A.game(`(r => ({ y: ctx.foot.person.obj.position.y, heliY: r.heli.obj.position.y, own: (${SHOW}).P.size, lead: !!ctx.chopper.debug.C, coins: 0, dist: (() => { let d = 999; const p = Object.values(${S}.peers).find(p => p.onScreen); return p ? Math.hypot(p.drawnX - r.heli.obj.position.x, p.drawnZ - r.heli.obj.position.z) : d; })() }))(ctx.chopper.debug.R.on)`);
  t.check("one helicopter on A's screen, both in it, moving together", T2.own === 0 && Math.abs(T2.y - T2.heliY) < 3 && T2.dist < 45, JSON.stringify(T2)); t.check("on B's screen A sits in hers too", await B.game(`(${SHOW}).P.size === 0 && Object.values(${S}.peers).some(p => p.f && p.f[3] >= 3670 && p.f[3] < 3700)`)); await t.shot("together");
  await B.page.close(); pages.length = 0; t.check("B is gone in the air: A is brought home all the same", await A.until(`!ctx.chopper.flying`, "A lands", 120000) && await A.game(`ctx.foot.debug.F.phase === "walk" && Math.abs(ctx.foot.person.obj.position.y) < 0.12 && ctx.chopper.debug.S.spent === 0 && !ctx.chopper.debug.C.shoe`));
}
