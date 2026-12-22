// 🌍 A FRIEND WATCHES THE DA'S CASE (golden rule 11; careers/lawshift.js shares the hearing's cast as d.x.da when her
// side is the DA, careers/dawatch.js is the friend's side): two friends in a party in Midwood's courthouse. She
// prosecutes; the friend gets "👀 Watch the People's case (…)" at the 2B doors and, in the friend's own copy of
// Courtroom 2B, sees her at the prosecution table, Mr. Lefkowitz + the defendant at the defence table, the witness on
// the stand (ids + poses on the wire, never lines). Nothing of it is the friend's: no shift, no pay. When her hearing
// ends, the friend is back in the lobby and the friend's courtroom has its prosecutor back at his own table.
// Then the same for her DEFENCE hearing ("👀 Watch the case (…)", her at the defence table).
// On the LOCAL relay (never production). + a picture FROM THE FRIEND's SCREEN (--shots): smoke-shots/3d-careersdashare-friend.png
const path = require("path");
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 31000 + ((process.pid + 47) % 20000);
const Q0 = `&enable=party,foot,town,atmos,openworld,homes,interiors,together,clothes,careers,places,law,phone,earn,hustle,world&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const SHOTS = process.argv.includes("--shots");

module.exports = {
  name: "careersdashare",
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
    catch (e) { t.check("careersdashare threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of guests) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};

async function body(t, guests) {
  const g = t.game, Hp = hostPage(t);
  const D = `ctx.careers.debug`, LW = `ctx.careers.debug.law.LW`, DW = `ctx.careers.debug.daWatch.DW`;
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
  t.check("the friend's 2B doors are plain while nobody prosecutes", await B.game(`(() => { const h = __interiors.room.hots.find(x => x.id === "doors2b"); const l = typeof h.label === "function" ? h.label() : h.label; return !/People's case/.test(l); })()`));
  // she is an Assistant DA; her hearing starts (as the desk's ▶️ does)
  await g(`(() => { ${D}.hire("lawyer"); const r = ${D}.S().roles.lawyer; r.rank = 2; r.sp = 12; ${D}.side.pick("lawyer", "da"); ${LW}.force.case = "da_polka"; ${LW}.force.slow = 1; return true; })()`);
  t.check(`she is the DA (${await g(`${D}.side.of("lawyer")`)}) and a shift may start in a party's Free Roam (${await g(`${D}.blocked("lawyer")`)})`, await g(`${D}.side.of("lawyer") === "da"`) && !await g(`${D}.blocked("lawyer")`));
  await g(`(${D}.K.indoor = true, ${D}.start("lawyer"), import("./js/features/careers/engine.js").then(m => (m.INDOOR.lawyer(__interiors.room, ${D}.ROLES.lawyer, {}), true)))`);
  if (!await Hp.until(`ctx.state === "placesHearing"`, "her hearing starts", 120000)) { t.check(`why not: ${JSON.stringify(await g(`({ on: ctx.careers.onShift(), active: ${LW}.active, side: ${LW}.side, state: ctx.state, log: ${D}.K.log.slice(-4), err: (window.__errs || []).slice(-3) })`))}`, false); return; }
  // (her lines closed as she reads them, up to her opening: the hearing waits on her pick while the friend looks)
  for (let i = 0; i < 150; i++) { const r = await t.L(`import("./js/core/dialog.js").then(m => { if (m.isChoiceOpen()) return "choice"; if (m.isOpen()) { m.dialogFastForward(); } return "line"; })`); if (r === "choice") break; await Promise.all([Hp.frames(10), B.frames(4)]); }
  t.check("her hearing waits on her opening", await t.L(`import("./js/core/dialog.js").then(m => m.isChoiceOpen())`));
  let lab = "";
  for (let i = 0; i < 40; i++) { await Promise.all([Hp.frames(10), B.frames(10)]); lab = await B.game(`(() => { const h = __interiors.room.hots.find(x => x.id === "doors2b"); return typeof h.label === "function" ? h.label() : h.label; })()`); if (/People's case/.test(lab)) break; }
  t.check(`the friend's 2B doors: "${lab}"`, /👀 Watch the People's case \(/.test(lab));
  await B.game(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "doors2b"); h.action(rt); return true; })()`);
  if (!await B.until(`ctx.state === "placesHearing"`, "the friend: into Courtroom 2B", 60000)) return;
  let seen = null;
  for (let i = 0; i < 40; i++) {
    await Promise.all([Hp.frames(20), B.frames(20)]);
    seen = await B.game(`(() => { const w = ${DW}; return { rows: (w.rows || []).map(r => r[0]), seen: w.stats.seen }; })()`);
    if (seen.rows.includes("lulu") && seen.rows.includes("d") && seen.seen >= 3) break;
  }
  t.check(`ON THE FRIEND's SCREEN: her, the judge, Mr. Lefkowitz, the defendant, the witness (${JSON.stringify(seen)})`, seen && ["lulu", "judge", "counsel", "d", "w"].every(k => seen.rows.includes(k)) && seen.seen >= 3);
  const at = await B.game(`import("./js/features/law/court.js").then(async m => { const C = await m.courtStage(); let me = null; C.set.scene.traverse(o => { if (!me && o.userData && /^luluPerson/.test(o.userData.personKey || "") && Math.abs(o.position.z + 0.35) < 0.3 && o.position.x > 1) me = o.position.toArray().map(v => +v.toFixed(2)); }); return { me, pros: C.prosecutor.obj.position.toArray().map(v => +v.toFixed(2)) }; })`);
  t.check(`…she stands at the prosecution table, Mr. Lefkowitz at the defence table, in the friend's room (${JSON.stringify(at)})`, at && Array.isArray(at.me) && Math.abs(at.me[0] - 1.95) < 0.3 && Math.abs(at.pros[0] + 1.95) < 0.3);
  t.check("…and nothing of it is the friend's: no shift", await B.game(`!ctx.careers.onShift()`));
  if (SHOTS) { await Promise.all([Hp.frames(60), B.frames(60)]); await B.page.screenshot({ path: path.join(__dirname, "..", "..", "smoke-shots", "3d-careersdashare-friend.png") }); }
  // she leaves the courtroom (skips the scene): the friend is back in the lobby
  for (let i = 0; i < 200 && await g(`ctx.state === "placesHearing"`); i++) { await t.L(`(() => { const b = document.querySelector("#dialog .opt"); if (b) { b.click(); b.click(); return true; } return import("./js/core/skip.js").then(m => (m.skipNow(), true)); })()`); await Promise.all([Hp.frames(30), B.frames(30)]); }
  t.check("her hearing ends", !await g(`ctx.state === "placesHearing"`));
  t.check("…the friend is back in the courthouse lobby", await B.until(`ctx.state === "interior" && __interiors.room && __interiors.room.def.id === "courthouse"`, "the friend: back in the lobby", 60000));
  const back = await B.game(`import("./js/features/law/court.js").then(async m => (await m.courtStage()).prosecutor.obj.position.x)`);
  t.check(`…the friend's courtroom has its prosecutor back at his own table (x ${back})`, Math.abs(back - 3.25) < 0.05);
  t.check("…her share is off once the hearing is over", await g(`!(${D}.law.LW.active)`) );
  for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`); await Hp.frames(6); }
  // ── the DEFENCE is shared the same way (her side "def": "👀 Watch the case (…)", her at the defence table) ──
  await g(`(() => { ${D}.S().roles.lawyer.branch = "def"; ${LW}.force.case = "bench"; return true; })()`);
  t.check(`she is the defence now; a second shift may start (${await g(`${D}.blocked("lawyer")`)})`, await g(`${D}.side.of("lawyer") === "def"`) && !await g(`${D}.blocked("lawyer")`));
  await g(`(${D}.K.indoor = true, ${D}.start("lawyer"), import("./js/features/careers/engine.js").then(m => (m.INDOOR.lawyer(__interiors.room, ${D}.ROLES.lawyer, {}), true)))`);
  if (!await Hp.until(`ctx.state === "placesHearing"`, "her defence hearing starts", 120000)) return;
  for (let i = 0; i < 150; i++) { const r = await t.L(`import("./js/core/dialog.js").then(m => { if (m.isChoiceOpen()) return "choice"; if (m.isOpen()) { m.dialogFastForward(); } return "line"; })`); if (r === "choice") break; await Promise.all([Hp.frames(10), B.frames(4)]); }
  let lab2 = "";
  for (let i = 0; i < 40; i++) { await Promise.all([Hp.frames(10), B.frames(10)]); lab2 = await B.game(`(() => { const h = __interiors.room.hots.find(x => x.id === "doors2b"); return typeof h.label === "function" ? h.label() : h.label; })()`); if (/Watch the case/.test(lab2)) break; }
  t.check(`the friend's 2B doors, for the defence: "${lab2}"`, /👀 Watch the case \(/.test(lab2));
  await B.game(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "doors2b"); h.action(rt); return true; })()`);
  if (!await B.until(`ctx.state === "placesHearing"`, "the friend: into Courtroom 2B again", 60000)) return;
  let seen2 = null;
  for (let i = 0; i < 40; i++) {
    await Promise.all([Hp.frames(20), B.frames(20)]);
    seen2 = await B.game(`(() => { const w = ${DW}; return { rows: (w.rows || []).map(r => r[0]), lulu: ((w.rows || []).find(r => r[0] === "lulu") || [])[1] }; })()`);
    if (seen2.rows.includes("lulu") && seen2.rows.includes("d")) break;
  }
  t.check(`ON THE FRIEND's SCREEN, the defence: her at the DEFENCE table (x×10 = ${seen2 && seen2.lulu}), her client, the witness, the prosecutor (${JSON.stringify(seen2)})`, seen2 && ["lulu", "judge", "counsel", "d", "w"].every(k => seen2.rows.includes(k)) && Math.abs(seen2.lulu + 19.5) < 3);
  if (SHOTS) { await Promise.all([Hp.frames(60), B.frames(60)]); await B.page.screenshot({ path: path.join(__dirname, "..", "..", "smoke-shots", "3d-careersdashare-friend-defence.png") }); }
  for (let i = 0; i < 200 && await g(`ctx.state === "placesHearing"`); i++) { await t.L(`(() => { const b = document.querySelector("#dialog .opt"); if (b) { b.click(); b.click(); return true; } return import("./js/core/skip.js").then(m => (m.skipNow(), true)); })()`); await Promise.all([Hp.frames(30), B.frames(30)]); }
  t.check("…the friend is back in the lobby after her defence hearing", await B.until(`ctx.state === "interior" && __interiors.room && __interiors.room.def.id === "courthouse"`, "the friend: back in the lobby (2)", 60000));
}
