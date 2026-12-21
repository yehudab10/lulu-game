// ⚖️ PLAYER LAW, SLICE 3 — A PLAYER DA AND A PLAYER JUDGE ON A CONSENTING BOOKED PLAYER'S CASE (roadmap 64 stage 5;
// careers/pvp.js + plaw.js › COURT ↔ the relay's /civic/plaw/* — server/civic.mjs; plan §8.4 + §19.2). Two pages in a 🎉
// group (Free Roam) on the LOCAL relay (CIVIC=1 PLAW=1), both with usernames.
//   1. the GAME books the friend (law's own arrest, two counts) → her docket opens; her setting Off → no official sees it
//   2. Everyone → the host, a DA on shift, sees "⚖️ The docket" (📱 notice row) → takes the case → the relay's aid → HER game
//      decides → her sheet (the game's own charge names) comes back → the DA picks "go easy" → HER game keeps it: law's court
//      event row drops the lightest count (law's own `drop`); +1 service point, never a coin
//   3. the same official the same real day as a judge → HER game refuses ("again" — never twice a real day)
//   4. a new day: a judge on shift rules "strict" → HER plea gets ONE option with the harshest plain plea's odds (never above
//      the NPC maximum), and one free appeal to Judge Pfeffer with the average odds
//   5. her 📱 🚩 row; the report reaches the relay; a made-up band / a stranger's pick is refused on her device
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 32000 + ((process.pid + 137) % 20000);
const Q0 = `&enable=party,foot,town,atmos,openworld,homes,interiors,together,clothes,careers,places,law,phone,earn,hustle,world&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}&civicnet=1`;

module.exports = {
  name: "careersplawcourt",
  fast: false,     // (two pages on the relay keep a real performance.now)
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
    catch (e) { t.check("careersplawcourt threw", false, String(e && e.stack || e).slice(0, 500)); }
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
  const offName = `Zzoff${sfx}`, herName = `Zzher${sfx}`;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000);
  t.check("the official takes a username", (await g(`ctx.accounts.setName(${JSON.stringify(offName)})`) || {}).ok === true);
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return;
  await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
  const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`);
  const B = await guestPage(t, "friend", { totalCoins: 400, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] }, `${Q0}&party=${code}&with=${hostUid}`, { width: 844, height: 390 });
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
  if (!await Hp.until(`${PV}.peers(true).some(p => p.name && p.name.toLowerCase() === ${JSON.stringify(herName.toLowerCase())})`, "the official's game knows her username (the relay's ticket)", 90000)) return;
  if (!await B.until(`${PV}.peers(true).some(p => p.name && p.name.toLowerCase() === ${JSON.stringify(offName.toLowerCase())})`, "her game knows the official's username", 90000)) return;
  for (const P of [Hp, B]) await P.game(`${PV}.probe()`);
  t.check("the relay's switch is on", (await B.game(`${PV}.PV.cfgOn`)) === true && (await g(`${PV}.PV.cfgOn`)) === true);

  // the host: a DA on shift (the lawyer's branch at rank 2+)
  t.check("the host is hired as a lawyer", !!await g(`${D}.hire("lawyer")`));
  await g(`(() => { const r = ${D}.S().roles.lawyer; r.rank = Math.max(r.rank, 2); r.branch = "da"; return true; })()`);
  await g(`(${D}.K.indoor = true, true)`);       // (an indoor shift lives in its room's runner — the courtroom; the test stands in for it)
  const why0 = await g(`${D}.blocked("lawyer")`);
  const started = !!await g(`${D}.start("lawyer", 4243)`);
  const diag = await g(`JSON.stringify({ why: ${JSON.stringify(why0)}, sh: ${D}.S().shift && ${D}.S().shift.role, role: ${PV}.officialRole(), side: ${PV}.sideOf(), rec: ${D}.S().roles.lawyer })`);
  t.check(`…on the DA's side, on shift (${diag})`, started && (await g(`${PV}.officialRole()`)) === "da");

  // 1. the GAME books her — Player law Off: no docket for any official
  await B.game(`(${D}.S().pl = "off", ${D}.S().plNext = "", true)`);
  await B.game(`(ctx.law.arrest(["SPEEDING", "JAYWALKING"], { onFoot: true }), true)`);
  if (!await B.until(`!!${PV}.PV.docket && ${PV}.PV.docket.charges.length === 2`, "the game's arrest opens her docket (two counts)", 60000)) return;
  await new Promise(r => setTimeout(r, 2500));
  t.check("her Player law Off: the DA's docket is empty", (await g(`${PV}.docket().length`)) === 0);
  // 2. Everyone → the DA sees her on the docket
  await B.game(`(${D}.S().pl = "all", true)`);
  if (!await Hp.until(`${PV}.docket().length === 1`, "Everyone: she's on the DA's docket (📱 ⚖️ The docket)", 30000)) {
    t.check("diag her", false, JSON.stringify(await B.game(`({ st: ctx.state, X: ${PV}.X, dk: ${PV}.PV.docket, cp: ${PV}.courtPlace(), set: ${PV}.setting(), cfg: ${PV}.PV.cfgOn, err: ${PV}.PV.err })`)));
    t.check("diag host", false, JSON.stringify(await g(`({ role: ${PV}.officialRole(), cp: ${PV}.courtPlace(), peers: ${PV}.peers(true, true).map(p => [p.name, p.dk, p.friend, p.blocked]) })`)));
    return;
  }
  t.check(`her place for a court action is fine while booked (${await B.game(`${PV}.courtPlace()`)}; state ${await B.game(`ctx.state`)})`, (await B.game(`${PV}.courtPlace()`)) === "");
  const sp0 = await g(`${D}.S().roles.lawyer.sp | 0`);
  const coins0 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  const herCoins0 = await B.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  t.check("the DA takes the case (the relay gave an aid)", (await g(`${PV}.takeCase(${PV}.docket()[0])`)) === true);
  if (!await Hp.until(`${PV}.PV.oc && Array.isArray(${PV}.PV.oc.charges)`, "HER game decided and sent her sheet", 30000)) { t.check("her log", false, JSON.stringify(await B.game(`${PV}.PV.log.slice(-8)`))); return; }
  t.check(`the DA sees HER sheet only — the game's own counts (${await g(`JSON.stringify(${PV}.PV.oc.charges)`)})`, (await g(`JSON.stringify(${PV}.PV.oc.charges.slice().sort())`)) === JSON.stringify(["JAYWALKING", "SPEEDING"]));
  const SHOTS = process.argv.includes("--shots"), path = require("path");
  const shotBoth = async (P, page, name, before) => { if (!SHOTS) return; for (const [w, h] of [[844, 390], [390, 844]]) { await page.setViewportSize({ width: w, height: h }); if (before) await P.game(before); await P.frames(12); await page.screenshot({ path: path.join(__dirname, "..", "..", "smoke-shots", `3d-careersplawcourt-${name}-${w}x${h}.png`) }); } await page.setViewportSize({ width: 844, height: 390 }); await P.frames(4); };
  await shotBoth(Hp, t.page, "docket", `(ctx.phone && ctx.phone.open && ctx.phone.open("careers-docket"), true)`);
  t.check("the DA picks inside the band: go easy", (await g(`${PV}.pickBand("lenient")`)) === true);
  if (!await B.until(`!!(${PV}.PV.bench.prosecute && ${PV}.PV.bench.prosecute.band === "lenient")`, "HER game keeps the DA's pick for her hearing", 30000)) return;
  const ev = await B.game(`(() => { const e = ${PV}.daEvent({ charges: ["SPEEDING", "JAYWALKING"] }); return e && { drop: e.drop, nudge: e.nudge || "", n: e.lines.length, who: e.lines[0].who }; })()`);
  t.check(`her court: ONE event row — the lightest count leaves (law's own drop) (${JSON.stringify(ev)})`, ev && ev.drop === 1 && !ev.nudge && ev.n === 2 && /^DA /.test(ev.who));
  t.check("…only once", (await B.game(`${PV}.daEvent({ charges: ["SPEEDING", "JAYWALKING"] })`)) === null);
  t.check("+1 service point for the DA", (await g(`${D}.S().roles.lawyer.sp | 0`)) === sp0 + 1);
  t.check("never a coin from a player (the DA's wallet as it was)", (await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`)) === coins0);
  t.check("…and nothing left her wallet for it", (await B.L(`import("./js/core/save.js").then(m => m.wallet.coins)`)) === herCoins0);
  t.check("her ledger: this official, today", (await B.game(`${D}.S().plLed.by.includes(${JSON.stringify(offName)})`)) === true);

  // 3. the same official, the same real day, as a judge → refused on HER device
  await g(`(${D}.end && ${D}.end(), true)`);
  await g(`(() => { ${D}.S().shift = null; ${D}.quit("lawyer"); return true; })()`);      // (a lawyer can't also be a judge: careers' CONFLICTS)
  t.check("the host is hired as a judge", !!await g(`${D}.hire("judge")`));
  await g(`(${D}.K.indoor = true, true)`);
  t.check("…on the bench", !!await g(`${D}.start("judge", 4244)`) && (await g(`${PV}.officialRole()`)) === "judge");
  await g(`(${D}.S().plCourt = null, true)`);       // (the official's own ledger forgets — HER game must still say no)
  if (!await Hp.until(`${PV}.docket().length === 1`, "she's on the judge's docket", 30000)) return;
  t.check("the judge asks", (await g(`${PV}.takeCase(${PV}.docket()[0])`)) === true);
  if (!await Hp.until(`!${PV}.PV.oc`, "…and HER game says no", 30000)) return;
  t.check("HER game refused: the same official twice a real day", (await B.game(`${PV}.PV.log.some(l => l.ev === "refuse" && l.why === "again")`)) === true);

  // 4. a new real day (her ledger as yesterday's): the judge rules strict
  await B.game(`(${D}.S().plLed = { day: "1999-1-1", by: [] }, true)`);
  await g(`(${D}.S().plCourt = null, true)`);
  if (!await Hp.until(`${PV}.docket().length === 1`, "she's on the judge's docket again", 30000)) return;
  const jsp0 = await g(`${D}.S().roles.judge.sp | 0`);
  t.check("the judge hears it", (await g(`${PV}.takeCase(${PV}.docket()[0])`)) === true);
  if (!await Hp.until(`${PV}.PV.oc && Array.isArray(${PV}.PV.oc.charges)`, "her sheet reaches the bench", 30000)) { t.check("her log", false, JSON.stringify(await B.game(`${PV}.PV.log.slice(-8)`))); return; }
  t.check("the judge rules inside the band: strict", (await g(`${PV}.pickBand("strict")`)) === true);
  if (!await B.until(`!!(${PV}.PV.bench.judge && ${PV}.PV.bench.judge.band === "strict")`, "HER game keeps the ruling for her plea", 30000)) return;
  const opt = await B.game(`(async () => {
    const m = await import("./js/features/law/court.js"), P = await import("./js/features/careers/plaw.js"), LD = await import("./js/features/law/data.js");
    const o = m.DEFENSE_HOOKS.map(h => h(["SPEEDING"], { solo: true })).find(x => x && x.player);
    if (!o) return null;
    const ap = o.appeal("jail");
    return { label: o.label, outcomes: o.outcomes, within: P.withinNpc(o.outcomes, LD.DEFENSE_POOL), strict: JSON.stringify(o.outcomes) === JSON.stringify(P.bandsFrom(LD.DEFENSE_POOL).strict),
      appeal: ap && JSON.stringify(ap.outcomes) === JSON.stringify(P.bandsFrom(LD.DEFENSE_POOL).standard), q: ap && ap.q };
  })()`);
  t.check(`her plea: ONE option — Judge ${offName}'s ruling (${opt && opt.label})`, !!opt && opt.label.includes(offName));
  t.check("…with the harshest PLAIN plea's odds — never above the NPC maximum", !!opt && opt.strict && opt.within);
  t.check(`…and one free appeal to Judge Pfeffer with the average odds (${opt && opt.q})`, !!opt && opt.appeal && /Pfeffer/.test(opt.q));
  t.check("+1 service point for the judge? no — ≤ 1 a real day from players across her court work (the DA's took it)", (await g(`${D}.S().roles.judge.sp | 0`)) === jsp0);
  t.check("never a coin from a player", (await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`)) === coins0);
  // a stranger's pick / a made-up band — refused on HER device
  const forged = await B.game(`(() => {
    const p = ${PV}.peers(true).find(q => q.name), pv = ${PV};
    pv.PV.case = { aid: "QQQQQQQQQQQQ", kind: "judge", name: p.name, at: Date.now(), peer: p };
    pv.onPick(p, "QQQQQQQQQQQQ", "death");
    const band = pv.PV.bench.judge.band, why1 = (pv.PV.log.slice(-1)[0] || {}).why;
    pv.PV.case = { aid: "QQQQQQQQQQQQ", kind: "judge", name: p.name, at: Date.now(), peer: p };
    pv.onPick(Object.assign({}, p, { name: "Somebodyelse" }), "QQQQQQQQQQQQ", "lenient");
    const why2 = (pv.PV.log.slice(-1)[0] || {}).why, band2 = pv.PV.bench.judge.band;
    pv.PV.case = null;
    return { band, why1, why2, band2 };
  })()`);
  t.check(`a made-up band / a pick from someone else is refused on HER device (${JSON.stringify(forged)})`, forged && forged.why1 === "band" && forged.why2 === "who" && forged.band === "strict" && forged.band2 === "strict");
  // 5. her 🚩 rows + a report
  t.check("her 📱: a 🚩 row for each official action", (await B.game(`(${D}.S().plRep || []).filter(r => !r.done).map(r => r.kind).sort().join(",")`)) === "judge,prosecute");
  const rep = await B.game(`${PV}.report(${D}.S().plRep.find(r => r.kind === "judge"))`);
  t.check(`the report reaches the relay (${JSON.stringify(rep)})`, rep && rep.ok === true);
  await shotBoth(B, B.page, "report", `(ctx.phone && ctx.phone.open && ctx.phone.open("careers-plaw"), true)`);
  // the verdict closes her docket and clears the bench
  await B.game(`import("./js/core/ctx.js").then(m => (m.emit("law:verdict", { verdict: "fine", fine: 10, paid: 10, charges: ["SPEEDING"] }), true))`);
  t.check("the verdict closes her docket + clears the bench", (await B.game(`!!${PV}.PV.docket.closed && !${PV}.PV.bench.judge`)) === true);
  await new Promise(r => setTimeout(r, 1500));
  t.check("…and she's off the docket", (await g(`${PV}.docket().length`)) === 0);
}
