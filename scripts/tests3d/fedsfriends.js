// 🕴️👯 A friend beside her (ci/feds): two real pages on the LOCAL relay. The box starts just before a friend joins → the gray cars drive on like anybody, the case waits, nothing is left standing on either
// screen. Then the line: the friend stands there and sees the cruisers stop at the paint and the two officers; a gray car of hers is a gray car on the friend's screen. None of it is the friend's trouble.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), path = require("path");
const PORT = 23000 + (process.pid % 20000), Q0 = `&enable=multiplayer,party,law,streets,town,atmos,openworld,foot,feds&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, D = `ctx.feds.debug`;
const PART = (process.env.FEDSF_PART || "group,near").split(","); let relay = null;
module.exports = {
  name: "fedsfriends", fast: "real", viewport: { width: 844, height: 390 }, query: Q0, save2d: { totalCoins: 900, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT); setWallCap(6 * 60000); const guests = [];
    try { await body(t, guests); } catch (e) { t.check("threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const g of guests) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } } relay.kill(); }
  },
};
async function body(t, guests) {
  const g = t.game, H = hostPage(t);
  for (const p of PART) await (p === "group" ? group : nearby)(t, guests, g, H);
}
async function group(t, guests, g, H) {
  await g(`L3.startRun({ mode: "cruise", quick: true, s: 12800 })`); await t.until(`__lulu3d.ctx.state === "playing"`, "her run starts", 120000);
  await g(`(() => { ctx.traffic.config.enabled = false; ctx.traffic.clear(); ctx.law.hold(9999); ctx.G.tutorial = false; const c = ctx.car, p = ctx.world.road.point(12800, 1.75, {}); c.place(p.x, p.z, p.h); c.s = 12800; c.vx = Math.sin(p.h) * 24; c.vz = Math.cos(p.h) * 24; ${D}.reset(); ${D}.FORCE.holy = false; ctx.feds.fact("chase", "BANK HEIST", 4, { from: "NY", to: "NJ" }); const S = ${D}.S; S.stage = 4; S.next = 0; window.__box = ${D}.office.start(); return true; })()`);
  t.check("the box starts", await g(`__box && ${D}.office.G.all.size === 3`)); await H.frames(20);
  await g(`(ctx.party.hostRoam(), true)`); if (!await H.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "she opens her drive to friends", 120000)) return; await H.frames(20);
  const b = await g(`({ on: !!${D}.office.B.on, f: ctx.feds.file, st: ctx.state })`); t.check("the box is off, the case waits, she just drives on", !b.on && b.f.stage === 4 && b.f.ops === 0 && b.st === "playing", JSON.stringify([b.on, b.f.stage, b.f.ops, b.st]));
  const code = await g(`ctx.party.code`), uid = await g(`ctx.party.uid`), A = await guestPage(t, "friend", { totalCoins: 700, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${Q0}&party=${code}&with=${uid}`, { width: 844, height: 390 }); guests.push(A);
  if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "the friend joins", 240000)) return;
  await g(`(() => { for (let i = 0; i < 30; i++) ${D}.office.second(1); return true; })()`); t.check("in a group the agents stay away", await g(`!${D}.office.B.on && !${D}.office.G.tail && !${D}.office.A.two`));
  const P = await atLine(t, g, H, A); t.check(`her friend sees the cruisers at the paint, the trooper's too (${P.seen} of ${P.c.length})`, P.c.length > 1 && P.seen === P.c.length, JSON.stringify(P)); t.check("in a group nothing is written down", (await g(`ctx.feds.file.facts.length`)) <= 1); t.check("none of it is the friend's trouble", P.calm);
  await g(`(ctx.party.leave && ctx.party.leave(), true)`).catch(() => { });
}
/** She comes over the line with three stars behind her; somebody stands 32 m past it. → what that screen shows of it */
async function atLine(t, g, H, A) {
  await A.L(`Promise.all([import("./js/core/ctx.js")]).then(([m]) => { const ctx = m.ctx; ctx.law && ctx.law.hold(9999); ctx.traffic.config.enabled = false; ctx.traffic.clear(); const q = ctx.world.road.point(10622, 12, {}); m.hook("update", () => { ctx.car.place(q.x, q.z, q.h + Math.PI); ctx.car.s = 10622; ctx.car.d = 12; ctx.car.vx = ctx.car.vz = 0; }, 400);
    const kind = o => { let k = ""; o.traverse(q => { const n = q.isMesh && [].concat(q.material)[0] && [].concat(q.material)[0].name; if (n === "LightRed") k = "cop"; }); return k; }; window.__see = () => ctx.scene.children.filter(o => o.visible && !ctx.traffic.cars.some(c => c.obj === o)).map(o => ({ k: kind(o), x: +o.position.x.toFixed(1), z: +o.position.z.toFixed(1) })); return true; })`); const h0 = await A.game(`ctx.G.hearts`);
  await g(`(() => { const c = ctx.car, p = ctx.world.road.point(10470, 1.75, {}); ctx.traffic.config.enabled = false; ctx.traffic.clear(); c.place(p.x, p.z, p.h); c.s = 10470; c.d = 1.75; c.vx = Math.sin(p.h) * 30; c.vz = Math.cos(p.h) * 30; ctx.law.hold(0); ctx.law._dbg.L.grace = 0; ctx.law.startChase("GRAND THEFT AUTO", { heat: 3 }); return true; })()`); await t.hold(7, 1);
  await H.until(`!!ctx.feds.debug.hand.H.scene`, "over the line", 40000); await t.hold(7, 0); await g(`(() => { const p = ctx.world.road.point(10640, 5.25, {}); window.__park = p; if (!window.__parked) { window.__parked = 1; import("./js/core/ctx.js").then(m => m.hook("update", () => { const p = window.__park; if (!p) return; ctx.car.place(p.x, p.z, p.h); ctx.car.s = 10640; ctx.car.vx = ctx.car.vz = 0; }, 400)); } return true; })()`);
  await H.until(`!!(ctx.feds.debug.hand.H.scene || {}).a && !!ctx.feds.debug.hand.H.scene.b`, "two officers out", 30000); await H.frames(90); await A.frames(90);
  const P = await g(`(() => { const S = ${D}.hand.H.scene, r = o => ({ x: +o.x.toFixed(1), z: +o.z.toFixed(1) }); return { c: [...S.units.map(u => u.car), S.bc].filter(Boolean).map(r), m: [S.a, S.b].map(p => r(p.obj.position)) }; })()`), S = await A.L(`__see()`); P.seen = P.c.filter(q => S.some(o => o.k === "cop" && Math.hypot(o.x - q.x, o.z - q.z) < 2)).length; P.near = P.c.filter(q => S.some(o => Math.hypot(o.x - q.x, o.z - q.z) < 1.2)).length; P.men = P.m.filter(q => S.some(o => o.k !== "cop" && Math.hypot(o.x - q.x, o.z - q.z) < 1)).length;
  await A.page.screenshot({ path: path.join(__dirname, "..", "..", "smoke-shots", `3d-fedsfriends-${A.label}.png`) }).catch(() => { }); P.calm = await A.game(`!ctx.law.chasing && ctx.feds.file.stage === 0`) && await A.game(`ctx.G.hearts`) === h0; return P;
}
/** Two players online near each other, not in a group. */
async function nearby(t, guests, g, H) {
  await g(`(window.__park = null, L3.startRun({ mode: "cruise", quick: true, s: 10400 }), true)`); await H.until(`ctx.state === "playing" && ctx.mp._debug.connected`, "she's online", 120000); await g(`(${D}.reset(), ${D}.FORCE.holy = false, true)`);
  const B = await guestPage(t, "stranger", { totalCoins: 0, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, Q0, { width: 844, height: 390 }); guests.push(B); await B.until(`ctx.state === "title"`, "somebody else boots", 120000); await B.game(`L3.startRun({ mode: "cruise", quick: true, s: 10640 })`); if (!await B.until(`ctx.state === "playing" && ctx.mp._debug.connected`, "online too", 120000)) return;
  const P = await atLine(t, g, H, B); t.check(`somebody driving by sees it too: the two officers and the nearest car (${P.men} + ${P.near}; three things a player is the most)`, P.men + P.near >= 3, JSON.stringify(P)); t.check("none of it is that player's trouble", P.calm);
  await g(`(${D}.hand.dropScene(), import("./js/features/feds/graycar.js").then(m => { window.__gc = m.add(10655, -8.3, -1, 0, (dt, c) => { c.speed = 0; }); }), true)`); await H.frames(60); await B.frames(90); const q = await g(`({ x: __gc.x, z: __gc.z })`), n = await B.L(`__see().filter(o => Math.hypot(o.x - ${q.x}, o.z - ${q.z}) < 1.5).length`); t.check("a gray car of hers stands on that screen too", n > 0, String(n));
}
