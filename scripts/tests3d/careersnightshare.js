// 🌍 A FRIEND WATCHES NIGHT COURT (golden rule 11; careers/nightcourt.js shares the sitting's cast as d.x.nc,
// careers/nightwatch.js is the friend's side): two friends in a party in Midwood's courthouse. She sits Night Court;
// the friend gets "👀 Watch Night Court (…)" at the 2B doors and, in the friend's own copy of the night courtroom, sees
// her on the bench with the gavel, the bailiff, and the two sides of the claim (ids + poses on the wire, never lines).
// Nothing of it is the friend's: no shift, no pay. When she adjourns, the friend is back in the lobby.
// On the LOCAL relay (never production). + a picture FROM THE FRIEND's SCREEN (--shots): smoke-shots/3d-careersnightshare-friend.png
const path = require("path");
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 31000 + ((process.pid + 41) % 20000);
const Q0 = `&enable=party,foot,town,atmos,openworld,homes,interiors,together,clothes,careers,places,law,phone,earn,hustle,world&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const SHOTS = process.argv.includes("--shots");

module.exports = {
  name: "careersnightshare",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: { width: 844, height: 390 },
  query: Q0,
  save2d: { totalCoins: 3000, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("careersnightshare threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of guests) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};

async function body(t, guests) {
  const g = t.game, Hp = hostPage(t);
  const D = `ctx.careers.debug`, NC = `ctx.careers.debug.night.NC`, NW = `ctx.careers.debug.watch.NW`;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000);
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return;
  await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
  const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`);
  const B = await guestPage(t, "friend", { totalCoins: 50, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend", cruiseUnlocked: true, cruisePlayed: true }, `${Q0}&party=${code}&with=${hostUid}`, { width: 844, height: 390 });
  guests.push(B);
  if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "the friend joins Free Roam", 240000)) return;
  if (!await B.until(`!ctx.party.joining`, "the friend's join teleport is done", 60000)) return;
  // both into Midwood, on foot, through the courthouse door
  const T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
  for (const P of [Hp, B]) {
    await P.game(`(ctx.town.load("midwood"), true)`);
    if (!await P.until(`ctx.town.loaded("midwood")`, `${P.label || "host"}: Midwood loads`, 180000)) return;
    await P.game(`ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 })`);
    if (!await P.until(`ctx.town.active && ctx.town.id === "midwood"`, `${P.label || "host"}: in Midwood`, 60000)) return;
    await P.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await P.until(`ctx.state === "footRun"`, `${P.label || "host"}: on foot`, 30000);
    await P.game(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, (() => { const sp = ctx.civic.spot("court"), F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; })(), true)`);
    await P.frames(8);
    await P.game(`(ctx.civic.enter("court"), true)`);
    if (!await P.until(`ctx.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "courthouse"`, `${P.label || "host"}: in the courthouse lobby`, 90000)) return;
  }
  await Promise.all([Hp.frames(30), B.frames(30)]);
  t.check("the friend's 2B doors are plain while nobody sits", await B.game(`(() => { const h = __interiors.room.hots.find(x => x.id === "doors2b"); const l = typeof h.label === "function" ? h.label() : h.label; return !/Watch Night Court/.test(l); })()`));
  // she is a judge; her sitting starts (as the desk's ▶️ does)
  await g(`(() => { ${D}.hire("judge"); ${NC}.force.cases = ["pie", "sock", "hedge"]; ${D}.law.LW.force.slow = 1; return true; })()`);
  t.check(`a sitting may start in a party's Free Roam (${await g(`${D}.blocked("judge")`)})`, !await g(`${D}.blocked("judge")`));
  await g(`(${D}.K.indoor = true, ${D}.start("judge"), import("./js/features/careers/engine.js").then(m => (m.INDOOR.judge(__interiors.room, ${D}.ROLES.judge, {}), true)))`);
  if (!await Hp.until(`ctx.state === "placesHearing"`, "her sitting starts", 120000)) return;
  // (her lines closed as she reads them; the two sides held mid-aisle while the friend looks)
  await g(`(${NC}.force.hold = "walkin", true)`);
  for (let i = 0; i < 150 && await g(`${NC}.beat`) !== "walkin"; i++) { await t.L(`import("./js/core/dialog.js").then(m => { if (m.isOpen() && !m.isChoiceOpen()) { m.dialogFastForward(); m.closeDialog(); } return true; })`); await Promise.all([Hp.frames(10), B.frames(4)]); }
  t.check("her sitting: the two sides walk in", await g(`${NC}.beat === "walkin"`));
  // the friend at the 2B doors
  let lab = "";
  for (let i = 0; i < 40; i++) { await Promise.all([Hp.frames(10), B.frames(10)]); lab = await B.game(`(() => { const h = __interiors.room.hots.find(x => x.id === "doors2b"); return typeof h.label === "function" ? h.label() : h.label; })()`); if (/Watch Night Court/.test(lab)) break; }
  t.check(`the friend's 2B doors: "${lab}"`, /👀 Watch Night Court \(/.test(lab));
  await B.game(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "doors2b"); h.action(rt); return true; })()`);
  if (!await B.until(`ctx.state === "placesHearing"`, "the friend: into the night courtroom", 60000)) return;
  // the caption line closes by itself; the friend's copy fills in
  let seen = null;
  for (let i = 0; i < 40; i++) {
    await Promise.all([Hp.frames(20), B.frames(20)]);
    seen = await B.game(`(() => { const w = ${NW}; return { rows: (w.rows || []).map(r => r[0]), seen: w.stats.seen }; })()`);
    if (seen.rows.some(r => /^p:/.test(r)) && seen.rows.includes("lulu") && seen.seen >= 3) break;
  }
  t.check(`ON THE FRIEND's SCREEN: her on the bench, the bailiff, the two sides of the claim (${JSON.stringify(seen)})`, seen && seen.rows.includes("lulu") && seen.rows.includes("bailiff") && seen.rows.includes("p:pie") && seen.rows.includes("d:pie"));
  const benchAt = await B.game(`import("./js/features/law/court.js").then(async m => { const C = await m.courtStage(); let out = null; C.set.scene.traverse(o => { if (!out && o.userData && /^luluPerson/.test(o.userData.personKey || "") && Math.abs(o.position.z + 6.6) < 0.3) out = o.position.toArray().map(v => +v.toFixed(2)); }); return out; })`);
  t.check(`…she stands on the bench in the friend's room (${JSON.stringify(benchAt)})`, Array.isArray(benchAt) && benchAt[1] > 1);
  t.check("…the room is night on the friend's screen too (the lamp, the plate)", await B.game(`import("./js/features/law/court.js").then(async m => { const C = await m.courtStage(); let plate = 0; C.set.scene.traverse(o => { if (o.isMesh && o.material && o.material.map && o.geometry.type === "PlaneGeometry" && Math.abs(o.position.z + 5.405) < 0.01) plate++; }); return plate > 0 && C.set.sun.intensity < 0.2; })`));
  t.check("…and nothing of it is the friend's: no shift", await B.game(`!ctx.careers.onShift()`));
  if (SHOTS) { await Promise.all([Hp.frames(60), B.frames(60)]); await B.page.screenshot({ path: path.join(__dirname, "..", "..", "smoke-shots", "3d-careersnightshare-friend.png") }); }
  // she walks off the bench (skips the scene): the friend is back in the lobby
  await g(`(${NC}.force.hold = null, true)`);
  for (let i = 0; i < 200 && await g(`ctx.state === "placesHearing"`); i++) { await t.L(`(() => { const b = document.querySelector("#dialog .opt"); if (b) { b.click(); b.click(); return true; } return import("./js/core/skip.js").then(m => (m.skipNow(), true)); })()`); await Promise.all([Hp.frames(30), B.frames(30)]); }
  t.check("her sitting ends (she leaves the courtroom)", !await g(`ctx.state === "placesHearing"`));
  t.check("…the friend is back in the courthouse lobby", await B.until(`ctx.state === "interior" && __interiors.room && __interiors.room.def.id === "courthouse"`, "the friend: back in the lobby", 60000));
}
