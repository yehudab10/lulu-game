// 🏛️ THE FEDERAL PRISON, slice 3 — OTHER PLAYERS IN THE YARD (features/fedprison + together's ZONED room, ci/fedprison):
// two players who never exchanged a code (the EVERYONE room, no party), arrested in DIFFERENT places — she on the highway,
// the stranger in Lakewood — both get federal time. Inside Shlufy Pines they're in ONE place: the wire says zone "fedpr"
// (→ place room WTFEDPR) for both, so each sees the other in the camp. She sits on the yard's bench (the stranger sees her
// sitting); they walk the lap side by side ("walking the lap with …"); a new face gets a line. Nothing crosses: each
// wallet, each term, each day stays her own. She's released → the stranger stops seeing her. On the LOCAL relay only.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 33000 + ((process.pid + 53) % 20000);
const Q0 = `&enable=multiplayer,foot,town,atmos,openworld,homes,interiors,together,clothes,usables,law,phone,onegame,fedprison,world&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const S = `ctx.mp._debug`, F = `ctx.fedprison`, FD = `ctx.fedprison.debug`;
const INSIDE = `ctx.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "fedprison"`;
const coins = `JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins`;

module.exports = {
  name: "fedprisonyard",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: { width: 844, height: 390 },
  query: Q0,
  save2d: { totalCoins: 3000, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid", cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("fedprisonyard threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of guests) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};

async function body(t, guests) {
  const g = t.game, Hp = hostPage(t);
  const fs = require("fs"), path = require("path");
  const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
  const keep = async label => { await t.shot(label); try { fs.mkdirSync(QA, { recursive: true }); fs.copyFileSync(path.join(__dirname, "..", "..", "smoke-shots", `3d-fedprisonyard-${label}.png`), path.join(QA, `fedprison-${label}.png`)); } catch (e) { /* (no --shots) */ } };
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000);
  await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.traffic && (ctx.traffic.config.enabled = false, ctx.traffic.clear()), true)`);
  if (!await Hp.until(`${S}.connected`, "she's online (EVERYONE)", 120000)) return;
  const B = await guestPage(t, "stranger", { totalCoins: 900, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend", cruiseUnlocked: true, cruisePlayed: true }, Q0, { width: 844, height: 390 }, { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } });
  guests.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "the stranger boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await B.until(`["playing", "footRun"].includes(ctx.state) && ${S}.connected`, "the stranger: playing + online", 120000)) return;
  t.check("not friends: no party on either screen", !await g(`!!(ctx.party && ctx.party.active)`) && !await B.game(`!!(ctx.party && ctx.party.active)`));
  // the stranger is in Lakewood (another place room: WTLAKEWOOD); she stays on the highway
  await B.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.town.load("lakewood"), true)`);
  if (!await B.until(`ctx.town.loaded("lakewood")`, "stranger: Lakewood loads", 180000)) return;
  await B.game(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })`);
  if (!await B.until(`ctx.town.active && ctx.town.id === "lakewood"`, "stranger: in Lakewood", 60000)) return;
  for (let i = 0; i < 20; i++) { await Promise.all([Hp.frames(10), B.frames(10)]); }
  const z0 = [await g(`${S}.me.w && ${S}.me.w[0]`), await B.game(`${S}.me.w && ${S}.me.w[0]`)];
  t.check(`before: two different places on the wire (her "${z0[0]}" = the highway, the stranger "${z0[1]}")`, z0[0] === "" && z0[1] === "lakewood");
  const w0 = [await Hp.L(coins), await B.L(coins)];

  // both get federal time (a plea: straight to the bus) — the search at the gate already done, so nobody waits on a dialog
  for (const P of [Hp, B]) {
    await P.game(`(${F}.debug.on(true), ${F}.sentence(["SECURITIES FRAUD"]), ${FD}.S.term && (${FD}.S.term.searched = true), true)`);
    if (!await P.until(INSIDE, `${P.label}: inside Shlufy Pines`, 120000)) return;
  }
  for (let i = 0; i < 20; i++) { await Promise.all([Hp.frames(10), B.frames(10)]); }
  const w1 = [await g(`JSON.stringify(${S}.me.w)`), await B.game(`JSON.stringify(${S}.me.w)`)];
  const pr = await g(`JSON.stringify(ctx.together.publicRoom())`);
  t.check(`inside: ONE place on the wire for both (zone "fedpr" → place room WTFEDPR): her ${w1[0]}, the stranger ${w1[1]}`, /^\["fedpr",0,0,0\]$/.test(w1[0]) && /^\["fedpr",0,0,0\]$/.test(w1[1]));
  t.check(`…her spot in the camp rides as d.in (${pr.slice(0, 90)})`, /"id":"fedprison","inst":"pines","zone":"fedpr"/.test(pr));

  // they see each other
  const sees = P => P.until(`ctx.together.debug.room().mates.some(m => /^mp:/.test(m.uid) && m.visible)`, `${P.label}: sees the other player in the camp`, 90000);
  t.check("🧑‍🤝‍🧑 she sees the stranger in the camp", await sees(Hp));
  t.check("🧑‍🤝‍🧑 the stranger sees her in the camp", await sees(B));
  t.check("…the stranger's camp says so (a new face — a line, once)", await B.until(`${FD}.LOG.some(e => e.ev === "company")`, "a new-face line", 30000));

  // the yard: she sits on the bench; the stranger sees her sitting
  await g(`(() => { const rt = __interiors.room, u = rt.data.usables.find(u => u.id === "yardBench1"); rt.lulu.obj.position.set(u.x, 0, u.z); rt.lulu.obj.rotation.y = Math.PI; ctx.usables.use(rt, u); return true; })()`);
  await B.game(`(() => { const rt = __interiors.room; rt.lulu.obj.position.set(5.4, 0, 6.6); rt.lulu.obj.rotation.y = 1.15; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = 1.15; return true; })()`);
  t.check("🪑 she sits on the yard's bench (✋ a seat — features/usables)", await g(`!!__interiors.room.data.sitting`));
  t.check("…and the stranger sees her SITTING there", await B.until(`ctx.together.mates().some(m => m.sit && Math.abs(m.x - 8.3) < 0.8 && Math.abs(m.z - 8.05) < 0.8)`, "her, sitting on the bench, on the stranger's screen", 30000));
  for (let i = 0; i < 6; i++) await Promise.all([Hp.frames(10), B.frames(10)]);
  if (await t.L(`!!document.querySelector("#dialog.open")`)) { /* (no line should be open) */ }
  // the stranger's picture of the yard
  try {
    await B.page.screenshot({ path: path.join(QA, "fedprison-together-stranger-sideways.png") });
  } catch (e) { /* */ }
  await g(`(ctx.usables.standUp(__interiors.room, { stay: true }), true)`);

  // the lap side by side: both on yard time, walking together
  const YARD = 3;
  for (const P of [Hp, B]) await P.game(`(() => { const T = ${FD}.S.term; T.slot = ${YARD}; T.lap = { half: false }; return true; })()`);
  await g(`(() => { const rt = __interiors.room; rt.lulu.obj.position.set(6.0, 0, 4.0); return true; })()`);
  await B.game(`(() => { const rt = __interiors.room; rt.lulu.obj.position.set(6.8, 0, 4.2); return true; })()`);
  const lapOk = await Hp.until(`${FD}.LOG.some(e => e.ev === "lapWith" && ctx.together.mates().some(m => m.name === e.name))`, "walking the lap with the stranger", 30000);
  t.check(`🏃 the lap side by side: her camp says she's walking it with the stranger ("${await g(`${FD}.company().lapWith`)}")`, lapOk, JSON.stringify(await g(`({ mates: ctx.together.mates(), lap: ${FD}.S.term.lap, co: ${FD}.company() })`)));
  // (the picture: side by side on the track, facing the tower)
  await g(`(() => { const rt = __interiors.room; rt.lulu.obj.position.set(6.3, 0, 3.6); rt.lulu.obj.rotation.y = 0.6; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = 0.6; return true; })()`);
  await B.game(`(() => { const rt = __interiors.room; rt.lulu.obj.position.set(7.25, 0, 3.0); rt.lulu.obj.rotation.y = 0.6; return true; })()`);
  for (let i = 0; i < 8; i++) await Promise.all([Hp.frames(10), B.frames(10)]);
  await keep("together-sideways");
  await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(30); await keep("together-upright");
  await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10);

  // nothing crosses: wallets, terms
  const w2 = [await Hp.L(coins), await B.L(coins)];
  const terms = [await g(`${F}.term.day`), await B.game(`${F}.term.day`)];
  t.check(`💰 nothing crosses: her wallet ${w0[0]} → ${w2[0]}, the stranger's ${w0[1]} → ${w2[1]}; each her own term (day ${terms[0]} / ${terms[1]})`, w2[0] === w0[0] && w2[1] === w0[1]);
  t.check("🧍 the room's people stay each screen's own (sharedLife: false — her Pinsky isn't the stranger's)", await g(`__interiors.room.def.sharedLife === false`));

  // she's out → she's gone from the stranger's camp
  await g(`(() => { const T = ${FD}.S.term; T.served = T.total - T.good - T.cut - 1; T.slot = 0; T.lap = null; return true; })()`);
  await g(`(() => { const rt = __interiors.room, h = rt.hots.find(h => h.id === "count"); rt.lulu.obj.position.set(h.x, 0, h.z + 0.6); return true; })()`);
  await g(`(__interiors.room.hots.find(h => h.id === "count").action(__interiors.room), true)`);
  for (let i = 0; i < 80 && await g(`${F}.serving || ctx.state === "interior"`); i++) { await t.tap(0); await t.frames(8); }
  t.check("🏠 she's out (home)", !await g(`${F}.serving`));
  t.check("…and gone from the stranger's camp", await B.until(`!ctx.together.debug.room().mates.some(m => /^mp:/.test(m.uid) && !m.leaving)`, "her gone from the stranger's yard", 60000));
  t.check("…the stranger is still inside, still serving", await B.game(`${F}.serving && ${INSIDE}`));
}
