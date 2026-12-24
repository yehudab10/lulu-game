// 🌍 A FRIEND BESIDE HER (golden rule 11 + ci/seenplay): two friends on the LOCAL relay. In the same pizza shop she robs the till: on her friend's screen
// she's drawn at the counter, HIS keeper stays at his place, the drawer is shut, and nothing of her scene takes his camera or his buttons; he can play
// the same till at the same time, and when she runs out his room is as it was. Outside, she works a lock: he sees her on that doorstep, and the door is his to try.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), W = require("../lib/qawatch.js");
let relay = null;
const PORT = 31000 + ((process.pid + 53) % 20000);
const Q0 = `&enable=party,foot,town,atmos,openworld,homes,interiors,together,clothes,shops,world,robbery,law,react,underworld,seasons&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const ROOMS = `import("./js/features/together/rooms.js")`;
module.exports = {
  name: "tillfriend", fast: "real", viewport: { width: 844, height: 390 }, query: Q0,
  save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid", cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    relay = await startRelay(PORT); setWallCap(8 * 60000); const guests = [];
    try { await body(t, guests); } catch (e) { t.check("tillfriend threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const g of guests) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } } relay.kill(); W.dropRelayErrors(t); }
  },
};
async function body(t, guests) {
  const g = t.game, Hp = hostPage(t), both = n => Promise.all([Hp.frames(n), B.frames(n)]); let B = null;
  await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run", 120000); await g(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "Free Roam", 120000)) return;
  const code = await g(`ctx.party.code`), uid = await g(`ctx.party.uid`);
  B = await guestPage(t, "friend", { totalCoins: 50, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend", cruiseUnlocked: true, cruisePlayed: true }, `${Q0}&party=${code}&with=${uid}`, { width: 844, height: 390 }); guests.push(B);
  if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing" && !ctx.party.joining`, "the friend joins", 240000)) return;
  const RT = `__interiors.room`, RB = `ctx.rob.debug.RB`;
  for (const P of [Hp, B]) {
    await P.game(`(import("./js/features/seasons/calendar.js").then(m => m.setDate("2026-11-24T11:00")), ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.town.load("midwood"), true)`);
    if (!await P.until(`ctx.town.loaded("midwood")`, "Midwood loads", 180000)) return;
    await P.game(`ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 })`); if (!await P.until(`ctx.town.active && ctx.town.id === "midwood"`, "in Midwood", 60000)) return;
    await P.game(`(ctx.foot.start("parked", { noIntro: true }), true)`); await P.until(`ctx.state === "footRun"`, "on foot", 30000);
    await P.game(`(Object.assign(${RB}.force, { roll: false, hour: 23, kidsLeave: 0 }), (() => { const sp = ctx.town.spot("pizza"), F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 0.3, 0.05, sp.z + sp.nz * 0.3); F.phase = "walk"; })(), true)`); await P.frames(6);
    await P.game(`(ctx.shops.enterShop("pizza"), true)`); if (!await P.until(`ctx.state === "interior" && window.__interiors && ${RT} && ${RT}.ready && ${RT}.def.id === "shopsPizza" && !!${RT}.data.robTill && (!${RT}.data.robFamily || ${RT}.data.robFamily.done)`, "in the pizza shop", 90000)) return;
  }
  await both(60);
  t.check("one pizza shop: the friend sees her in it", await B.until(`${ROOMS}.then(m => m.debug().mates.length === 1)`, "her, on his screen", 20000));
  const till = async P => { await P.game(`(() => { const rt = ${RT}, h = rt.hots.find(x => x.id === "robTill"); rt.lulu.obj.position.set(h.x, 0, h.z + 0.3); rt.use(h); return true; })()`); for (let i = 0; i < 20 && !await P.game(`!!${RT}.mode`); i++) { await P.frames(8); await P.game(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden").find(b => /back to turn/.test(b.textContent)); if (b) b.click(); return true; })()`); } return P.until(`!!${RT}.mode && ${RT}.data.robTill.want === 1`, "at the drawer", 12000); };
  const his = () => B.game(`(() => { const rt = ${RT}, k = rt.byId.server; return { keeper: +Math.hypot(k.p.obj.position.x - k.home.x, k.p.obj.position.z - k.home.z).toFixed(2), drawer: +rt.data.robTill.open.toFixed(2), mode: !!rt.mode, cam: !!rt.camFn, busy: !!rt.busy, hot: ctx.rob.hot }; })()`);
  t.check("she's at the till", await till(Hp)); await both(60); await t.tap(0); await both(40);
  const S1 = await his(), at = await B.game(`${ROOMS}.then(m => m.debug().mates[0])`), me = await g(`({ x: ${RT}.lulu.obj.position.x, z: ${RT}.lulu.obj.position.z })`);
  t.check(`ON HIS SCREEN she stands at the counter (${JSON.stringify(at)})`, at && at.visible && Math.hypot(at.x - me.x, at.z - me.z) < 0.6);
  t.check(`…his keeper is at his place, the drawer's shut, his camera and buttons are his (${JSON.stringify(S1)})`, S1.keeper < 0.15 && S1.drawer < 0.05 && !S1.mode && !S1.cam && !S1.busy && S1.hot === 0);
  t.check("he can play the same till at the same moment", await till(B)); await both(30);
  t.check("…two drawers, two purses: hers goes on", await g(`!!${RT}.mode && ${RT}.data.robTill.want === 1`));
  await B.game(`(${RT}.mode.update = () => true, true)`); await B.until(`!${RT}.mode && !${RT}.camFn && !${RB}.job`, "his play is over", 15000);
  await t.tap(1); await Hp.until(`!${RB}.job && !${RT}.camFn`, "she walks off", 15000); await g(`(${RT}.leave(), true)`); await Hp.until(`ctx.state === "footRun"`, "she's out", 30000);
  await both(120); const S2 = await his(); t.check(`she's gone, his shop is as it was (${JSON.stringify(S2)})`, S2.keeper < 0.15 && !S2.mode && !S2.cam && await B.until(`${ROOMS}.then(m => !m.debug().mates.some(x => !x.leaving))`, "gone", 15000));
  await B.game(`(${RT}.leave(), true)`); await B.until(`ctx.state === "footRun"`, "he's out", 30000);
  // ── a lock, and him on the path
  const put = (P, back) => P.game(`(() => { const d = ctx.homes.homes().filter(d => d.status == null)[3], F = ctx.foot.debug.F, l = Math.hypot(d.ap.x - d.door.x, d.ap.z - d.door.z) || 1, nx = (d.ap.x - d.door.x) / l, nz = (d.ap.z - d.door.z) / l; F.pos.set(d.ap.x + nx * ${back}, 0, d.ap.z + nz * ${back}); F.lulu.obj.position.copy(F.pos); F.phase = "walk"; window.__door = d; return { x: d.door.x, z: d.door.z, key: d.key }; })()`);
  const D = await put(Hp, 0), D2 = await put(B, 3); t.check("the same house on both screens", D.key === D2.key, JSON.stringify([D, D2])); await both(30);
  await g(`(ctx.homes.debug.HS.force.unlocked = false, true)`); await t.L(`import("./js/features/foot/lockplay.js").then(m => { window.__lk = m.lockDebug; return true; })`); await t.tap(0);
  for (let i = 0; i < 30 && !await t.L(`!!window.__lk.cur`); i++) { await Hp.frames(8); await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden").find(b => /Try the door/.test(b.textContent)); if (b) b.click(); return true; })()`); }
  await Hp.until(`window.__lk.cur && window.__lk.cur.S.phase === "work"`, "at the lock", 12000); await both(90);
  const seen = await B.game(`(() => { let best = null; ctx.scene.traverse(o => { if (o.userData && /^luluPerson/.test(o.userData.personKey || "") && o !== ctx.foot.obj && o.visible) { const v = o.getWorldPosition(new o.position.constructor()), d = Math.hypot(v.x - window.__door.door.x, v.z - window.__door.door.z); if (!best || d < best.d) best = { d: +d.toFixed(2), y: +v.y.toFixed(2) }; } }); return best; })()`);
  t.check(`ON HIS SCREEN she's on that doorstep (${JSON.stringify(seen)})`, !!seen && seen.d < 1.6);
  t.check("…no lock and no scene of hers on his screen; the walk is his", await B.game(`ctx.foot.phase === "walk" && !document.querySelector("#dialog.open")`));
  await t.tap(1); t.check("she steps back; the door is as it was for both", await Hp.until(`!window.__lk.cur && ctx.foot.phase === "walk"`, "off", 8000)); await both(20);
}
