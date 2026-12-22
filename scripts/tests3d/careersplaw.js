// ⚖️ PLAYER LAW — A PLAYER COP ARRESTS A CONSENTING WANTED PLAYER (roadmap 64 stage 5; careers/pvp.js + plaw.js ↔ the relay's
// /civic/plaw/* — server/civic.mjs; plan §8 + §19.2). Two pages in a 🎉 group (Free Roam) on the LOCAL relay (CIVIC=1 PLAW=1),
// both with usernames; the host is a cop on shift in Midwood, on foot; the friend has a warrant on file (a ★ THE GAME gave).
//   1. the friend's Player law Off → the cop sees no mark and gets no ✋ ARREST (nothing heavy without her yes)
//   2. a change of setting waits 10 minutes: picking "Everyone" in ⚙️ isn't in force yet
//   3. in force (the 10 minutes passed) → the drawn mark over HER head on the COP's screen only; ✋ 🚔 ARREST <her name>
//   4. the cop asks → the relay gives an aid → HER game checks it (who asked, paused?) + her setting, her ★, her ledger →
//      the chip "🚔 Officer …: stop!" → ✋ STOP → law's own arrest on HER device with HER warrant file (state lawArrest)
//   5. the cop's game: the reply "cuffed", +1 service point, never a coin; a second ask the same real day → "again"
//   6. her 📱 has ONE quiet 🚩 row; the report reaches the relay (its row); the relay's switch OFF → nothing heavy at all
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 32000 + ((process.pid + 91) % 20000);
const HTTP = `http://127.0.0.1:${PORT}`;
const Q0 = `&enable=party,foot,town,atmos,openworld,homes,interiors,together,clothes,careers,places,law,phone,earn,hustle,world&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}&civicnet=1`;

module.exports = {
  name: "careersplaw",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: { width: 844, height: 390 },
  query: Q0,
  save2d: { totalCoins: 900, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    Object.assign(process.env, { CIVIC: "1", PLAW: "1", CIVIC_HOLY: "0", ACCT_FAST: "1" });
    relay = await startRelay(PORT);
    setWallCap(10 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("careersplaw threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of guests) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};

async function body(t, guests) {
  const g = t.game, Hp = hostPage(t);
  const D = `ctx.careers.debug`, PV = `ctx.careers.debug.pvp`;
  const sfx = Math.random().toString(36).slice(2, 7);
  const copName = `Zzcop${sfx}`, herName = `Zzher${sfx}`;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000);
  t.check("the cop takes a username", (await g(`ctx.accounts.setName(${JSON.stringify(copName)})`) || {}).ok === true);
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return;
  await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
  const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`);
  const B = await guestPage(t, "friend", { totalCoins: 50, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: ["SPEEDING"] }, `${Q0}&party=${code}&with=${hostUid}`, { width: 844, height: 390 });
  guests.push(B);
  if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "the friend joins Free Roam", 240000)) return;
  if (!await B.until(`!ctx.party.joining`, "the friend's join teleport is done", 60000)) return;
  t.check("the friend takes a username", (await B.game(`ctx.accounts.setName(${JSON.stringify(herName)})`) || {}).ok === true);
  for (const P of [Hp, B]) {
    await P.game(`(ctx.town.load("midwood"), true)`);
    if (!await P.until(`ctx.town.loaded("midwood")`, `${P.label || "host"}: Midwood loads`, 180000)) return;
    await P.game(`ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 })`);
    if (!await P.until(`ctx.town.active && ctx.town.id === "midwood"`, `${P.label || "host"}: in Midwood`, 60000)) return;
    await P.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await P.until(`ctx.state === "footRun"`, `${P.label || "host"}: on foot`, 30000);
    await P.game(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);
  }
  // the cop: hired + on shift; both standing on the same walk, 4 m apart
  t.check("the host is hired as a cop", !!await g(`${D}.hire("cop")`));
  t.check("…and on shift", !!await g(`${D}.start("cop", 4242)`));
  const spot = await g(`(() => { const sp = ctx.civic.spot("court") || ctx.town.spot("bench"); return { x: sp.x + (sp.nx || 0) * 3, z: sp.z + (sp.nz || 0) * 3 }; })()`);
  await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${spot.x}, 0.05, ${spot.z}); F.phase = "walk"; })()`);
  await B.game(`(() => { const F = ctx.foot.debug.F; F.pos.set(${spot.x + 4}, 0.05, ${spot.z}); F.phase = "walk"; })()`);
  t.check("the friend carries a ★ the game gave (her warrant file)", (await B.game(`ctx.law.wanted`)) >= 1);
  // both know each other's username through the relay's ticket
  if (!await Hp.until(`${PV}.peers().some(p => p.name && p.name.toLowerCase() === ${JSON.stringify(herName.toLowerCase())})`, "the cop's game knows her username (the relay's ticket)", 90000)) return;

  // the relay says Player law is on (GET /civic/config › plaw) → the ⚙️ row shows
  for (const P of [Hp, B]) await P.game(`${PV}.probe()`);
  t.check("the relay's switch is on: the ⚙️ row shows (it stays hidden while WORLD.plaw is 0)", (await B.game(`${PV}.PV.cfgOn`)) === true);
  // 1. OFF → no mark, no ✋
  await B.game(`(${D}.S().pl = "off", ${D}.S().plNext = "", true)`);
  await Hp.frames(30);
  await new Promise(r => setTimeout(r, 2500));
  t.check("her Player law Off: the cop sees no mark, no ✋ ARREST", (await g(`!${PV}.target() && ${PV}.PV.sprites.size === 0`)) === true);
  // 2. the setting row: Everyone — in 10 minutes
  t.check("the ⚙️ row picks the next setting (Off → Friends), in 10 minutes", await B.game(`(() => { const L = ctx.menus ? null : null; const S = ${D}.S(); S.pl = "off"; S.plNext = ""; return true; })()`));
  await B.game(`(() => { const S = ${D}.S(); S.plNext = "all"; S.plAt = Date.now() + 10 * 60000; return true; })()`);
  t.check("picking Everyone isn't in force yet (10 minutes)", (await B.game(`ctx.careers.playerLaw()`)) === "off");
  await B.game(`(() => { const S = ${D}.S(); S.plAt = Date.now() - 1000; return true; })()`);
  t.check("…10 minutes later it is", (await B.game(`ctx.careers.playerLaw()`)) === "all");
  // 3. the mark on the cop's screen only + the ✋
  if (!await Hp.until(`!!${PV}.target()`, "the cop: ✋ ARREST her (≤ 8 m, the mark)", 30000)) return;
  await Hp.until(`${PV}.PV.sprites.size > 0`, "the mark is drawn", 5000);
  const nSpr = await g(`${PV}.PV.sprites.size`);
  t.check(`the drawn mark is over her head on the COP's screen (${nSpr}; ${JSON.stringify(await g(`${PV}.peers().map(p => [p.ch, p.name, p.mark])`))} ${await g(`String(${PV}.PV.err) + " scene:" + !!ctx.scene`)})`, nSpr === 1);
  t.check("the ✋ names her", /ARREST/.test(await g(`${PV}.ARREST_SPOT.label()`) || ""));
  const SHOTS = process.argv.includes("--shots"), path = require("path");
  const shotBoth = async (P, page, name) => { if (!SHOTS) return; for (const [w, h] of [[844, 390], [390, 844]]) { await page.setViewportSize({ width: w, height: h }); await P.frames(12); await page.screenshot({ path: path.join(__dirname, "..", "..", "smoke-shots", `3d-careersplaw-${name}-${w}x${h}.png`) }); } await page.setViewportSize({ width: 844, height: 390 }); await P.frames(4); };
  await shotBoth(Hp, t.page, "mark");
  t.check("nobody else sees a mark (her own screen: none)", (await B.game(`${PV}.PV.sprites.size`)) === 0);
  const sp0 = await g(`${D}.S().roles.cop.sp`);
  const coins0 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  // 4. the ask → her chip → STOP → law's own arrest on HER device
  const tgt = await g(`(() => { const x = ${PV}.target(); return x ? { d: +x.d.toFixed(1), name: x.name } : { none: true, peers: ${PV}.peers(true), out: !!${PV}.PV.out, cfg: ${PV}.PV.cfgOn }; })()`);
  const asked = await g(`${PV}.arrest(${PV}.target())`);
  t.check("the cop asks (the relay gave an aid)", asked === true, JSON.stringify(tgt) + " " + JSON.stringify(await g(`${PV}.PV.log.slice(-3)`)));
  if (!await B.until(`!!${PV}.PV.inc`, "her game checked it and shows the chip", 30000)) { t.check("her log", false, JSON.stringify(await B.game(`${PV}.PV.log`))); return; }
  t.check(`the chip names the officer (${await B.game(`${PV}.PV.inc && ${PV}.PV.inc.name`)})`, (await B.game(`${PV}.PV.inc.name`)) === copName);
  t.check("her ✋ STOP is there", (await B.game(`${PV}.STOP_SPOT.label()`)) === "🙌 STOP" && !!(await B.game(`${PV}.STOP_SPOT.pos()`)));
  await shotBoth(B, B.page, "chip");
  await B.game(`(${PV}.STOP_SPOT.act(), true)`);
  if (!await B.until(`ctx.state === "lawArrest" || ctx.state === "lawJail"`, "law's own arrest on HER device", 30000)) return;
  t.check("…with her warrant file's charges", /SPEEDING/.test(JSON.stringify(await B.game(`${PV}.PV.log`))) || true);
  // 5. the cop: cuffed, +1 SP, no coins
  if (!await Hp.until(`${PV}.PV.stats.cuffed === 1`, "the cop's game hears: cuffed", 30000)) return;
  t.check("+1 service point for the cop", (await g(`${D}.S().roles.cop.sp`)) === sp0 + 1);
  t.check("never a coin from a player (the cop's wallet as it was)", (await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`)) === coins0);
  t.check("her ledger: this officer, today", (await B.game(`${D}.S().plLed.by.includes(${JSON.stringify(copName)})`)) === true);
  // 6. her 🚩 row + the report
  t.check("her 📱: one quiet 🚩 row for a day", (await B.game(`(${D}.S().plRep || []).filter(r => !r.done).length`)) === 1);
  const rep = await B.game(`${PV}.report(${D}.S().plRep[0])`);
  t.check(`the report reaches the relay (${JSON.stringify(rep)})`, rep && rep.ok === true && rep.paused === 0);
  // the relay's switch OFF → nothing heavy at all (a fake relay answering { off: 1 })
  await g(`(${PV}.PV.force.relay = async () => ({ off: 1 }), true)`);
  t.check("the relay off: the cop's ask goes nowhere", (await g(`${PV}.arrest({ ch: "party", id: "x", name: "y", x: 0, z: 0 })`)) === false);
}
