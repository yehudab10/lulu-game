// 🔗 CRIMES FOR TWO (features/partners) — the shared half of partners3 … partners6: two real pages in one party
// against the LOCAL relay (never production), then one PART each (ci/partnerfix split the old partners3, whose wall time was
// two pages drawing for ten minutes — the same checks, files a machine can finish):
//   partners3 › dares   🎲 DOUBLE DARE · 🚗 FLAG & GRAB · 🍌 GETAWAY PEELS · a hacked friend's broadcast never pays me
//   partners4 › crew    another feature's crime for the crew (the bank job) → caught, broke → no bail → the judge → out
//   partners5 › ring    🔔 RING & SNEAK
//   partners6 › together  caught together with Player law on: one bails out, one sees the judge; the bailed charge comes up again
// Waits are in GAME frames (party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap } = require("./party3d.js");
const D = `ctx.law._dbg`, CR = `ctx.law.crew`, PZ = `ctx.partners`;
const COINS = `import("./js/core/save.js").then(m => m.wallet.coins)`;

/** A test module: one relay, two pages, `part(k)`. offset: the port range of the file. */
function pairTest(name, part, { offset = 0, coins = 500, enable = "" } = {}) {
  const PORT = 29000 + ((process.pid + offset) % 20000);
  const Q0 = `&enable=party,foot,town,atmos,openworld,homes${enable}&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
  return {
    name,
    fast: "real",     // (two pages on the relay keep a REAL performance.now — the party clock is built on it — and this file's flow trips on
                     //  a real-millisecond guard (e.g. the emote spam guard after the auto 👋) under the fast clock: the old clock)
    viewport: { width: 640, height: 360 },      // (software WebGL: the picture's size is the wall time; nothing here reads pixels)
    query: Q0,
    save2d: { totalCoins: coins, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid", convictions: 0, wanted: [] },
    async run(t) {
      const relay = await startRelay(PORT);
      setWallCap(10 * 60000);
      const guests = [];
      try { const k = await setup(t, guests, Q0); if (k) await part(k); }
      catch (e) { t.check(`${name} threw`, false, String(e && e.stack || e).slice(0, 500)); }
      finally {
        for (const g of guests) {
          t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
          try { await g.page.close(); } catch (e) { }
        }
        relay.kill();
      }
    },
  };
}

async function setup(t, guests, Q0) {
  const g = t.game, Hp = hostPage(t);
  t.check("ctx.partners service", await g(`!!${PZ} && typeof ${PZ}.ring === "function" && ${PZ}.PAY.dare.pot === 30`));
  await t.game(`L3.startRun({ mode: "cruise", quick: true })`);     // (▶ PLAY first, then 📱 👯 › Play with a friend — the title has no Friends tile any more)
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "▶ PLAY: her run starts", 120000);
  await t.game(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return null;
  const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`), HU = JSON.stringify(hostUid);
  const A = await guestPage(t, "guest", { totalCoins: 300, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${Q0}&party=${code}&with=${hostUid}`);
  guests.push(A);
  if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "guest joins Free Roam", 240000)) return null;
  const guestUid = await A.game(`ctx.party.uid`), GU = JSON.stringify(guestUid);
  const both = [Hp, A];
  const all = fn => Promise.all(both.map(fn));
  await all(p => p.game(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ${PZ}.debug.resetCaps(),
      window.__noBust = setInterval(() => { const L = ${D}.L; if (L.chase) L.chase.bust = 0; }, 10), true)`));
  const talk = async (p, untilCode, label, max = 300) => {
    for (let i = 0; i < max; i++) {
      if (await p.game(untilCode)) return true;
      if (await p.L(`!!document.querySelector("#dialog.open") || !document.querySelector("#screen") || document.querySelector("#screen").classList.contains("hidden")`)) await p.page.keyboard.press("Enter");
      await p.frames(3);
    }
    t.check(`${p.label}: ${label}`, false, "never reached · state " + await p.game(`ctx.state`));
    return false;
  };
  const coins = p => p.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  const calm = () => all(p => p.game(`(() => { const L = ${D}.L; if (L.chase) ctx.law.standDown("test"); L.units.length = 0; L.sus = 0; return true; })()`));
  const warn = (p, c) => p.game(`(${D}.L.grace = 0, ${D}.L.hold = 0, ${D}.L.partyHold = 0, ${D}.L.sus = 0, ctx.law.notice(${JSON.stringify(c)}, { msg: "⚠️" }))`);

  return { t, g, Hp, A, both, all, talk, coins, calm, warn, HU, GU };
}

async function dares(k) {
  const { t, g, Hp, A, both, all, talk, coins, calm, warn, HU, GU } = k;
  let h0 = 0, g0 = 0;
  // ── 🎲 DOUBLE DARE: far apart first (nothing), then side by side ──
  await g(`ctx.party._debug.place(400, 1.75, 0)`); await A.game(`ctx.party._debug.place(950, 1.75, 0)`);
  await all(p => p.frames(12));
  h0 = await coins(Hp); g0 = await coins(A);
  await warn(Hp, "RUNNING A STOP SIGN"); await warn(A, "RUNNING A STOP SIGN");
  await all(p => p.frames(60));
  t.check("a dare 550 m apart pays nothing", (await coins(Hp)) === h0 && (await coins(A)) === g0);
  await calm(); await all(p => p.frames(10));
  await A.game(`ctx.party._debug.place(410, -1.75, 0)`);
  await all(p => p.frames(12));
  h0 = await coins(Hp); g0 = await coins(A);
  await warn(Hp, "SPEEDING IN A SCHOOL ZONE"); await warn(A, "SPEEDING IN A SCHOOL ZONE");
  const dareOk = await Promise.all([Hp.until(`${PZ}.debug.S.dare >= 1`, "host: DOUBLE DARE", 30000), A.until(`${PZ}.debug.S.dare >= 1`, "guest: DOUBLE DARE", 30000)]);
  if (dareOk.every(Boolean)) {
    const dh = (await coins(Hp)) - h0, dg = (await coins(A)) - g0;
    t.check(`DOUBLE DARE pays the pot split: 15 + 15 (host +${dh}, guest +${dg})`, dh === 15 && dg === 15);
  }
  // no wall (ci/limits): 3 a day at the full pot, then the pot shrinks gently (earn's thin, 0.8) — the 4th pays 0.8 of the usual
  await calm(); await all(p => p.game(`(${PZ}.debug.S.dare = 3, true)`)); await all(p => p.frames(10));
  h0 = await coins(Hp); g0 = await coins(A);
  await warn(Hp, "HONKING AT A SHUL"); await warn(A, "HONKING AT A SHUL");
  const fourth = await Hp.until(`${PZ}.debug.S.dare >= 4`, "host: the 4th DOUBLE DARE", 30000), fourthG = await A.until(`${PZ}.debug.S.dare >= 4`, "guest: the 4th DOUBLE DARE", 30000); await all(p => p.frames(20));
  t.check(`…past 3 a real day the pot shrinks a little (the 4th: 12 of the usual 15 — never nothing; +${(await coins(Hp)) - h0})`, fourth && (await coins(Hp)) - h0 === 12);
  t.check(`…and her friend is paid the same thinner share (+${(await coins(A)) - g0})`, fourthG && (await coins(A)) - g0 === 12);
  // the same thing twice in a row is ONE dare (the warning, then the chase for it): nothing more
  await calm(); await all(p => p.frames(10));
  h0 = await coins(Hp); const n0 = await g(`${PZ}.debug.S.dare`);
  await warn(Hp, "HONKING AT A SHUL"); await warn(A, "HONKING AT A SHUL");
  await all(p => p.frames(60));
  t.check("the same thing again right away is the same dare: no second pay", (await coins(Hp)) === h0 && (await g(`${PZ}.debug.S.dare`)) === n0);
  // a hacked friend shouting "dare!" while I did nothing: nothing for me
  h0 = await coins(Hp);
  await A.game(`(ctx.party.broadcast("pzd", "LOITERING", 0, 0), ctx.party.broadcast("pzs", "x", ${HU}), ctx.party.broadcast("pzg", "k", ${HU}), true)`);
  await all(p => p.frames(60));
  t.check("a friend's broadcasts alone never pay me", (await coins(Hp)) === h0);
  await calm(); await all(p => p.game(`(${PZ}.debug.resetCaps(), true)`));

  // ── 🚗 FLAG & GRAB: the guest flags a car, the host jacks it ──
  await g(`ctx.party._debug.place(400, 1.75, 0)`); await A.game(`ctx.party._debug.place(412, -1.75, 0)`);
  await all(p => p.frames(12));
  h0 = await coins(Hp); g0 = await coins(A);
  // (the plan from 👯 › Missions — ci/crimefix: it stays on the line until it's done, not a 5 s banner)
  const HUID = await g(`ctx.party.uid`), AUID = await A.game(`ctx.party.uid`), MEM = JSON.stringify([HUID, AUID]);
  await g(`${PZ}.plan.start("partners.grab", { members: ${MEM}, me: ${JSON.stringify(HUID)}, by: ${JSON.stringify(HUID)} })`);
  await A.game(`${PZ}.plan.start("partners.grab", { members: ${MEM}, me: ${JSON.stringify(AUID)}, by: ${JSON.stringify(HUID)} })`);
  await all(p => p.frames(40));
  const pl = await Promise.all(both.map(p => p.game(`(() => { const e = document.querySelector(".pz-plan.on"); return e ? e.textContent : ""; })()`)));
  t.check("FLAG & GRAB plan: on both screens, what to do + where the partner is (stays up)", pl.every(x => /Flag & grab with/.test(x) && /waves a car down/.test(x) && /(right here|m away)/.test(x)), JSON.stringify(pl));
  await A.game(`${PZ}.debug.flag("pt:test:1")`);
  await A.frames(20);
  if (await Hp.until(`${PZ}.debug.R.flags.has("pt:test:1")`, "host hears the flag", 30000)) await g(`${PZ}.debug.jack("pt:test:1")`);
  const grab = await Promise.all([Hp.until(`${PZ}.debug.R.grab >= 1`, "host: FLAG & GRAB", 30000), A.until(`${PZ}.debug.R.grab >= 1`, "guest: FLAG & GRAB", 30000)]);
  if (!grab.every(Boolean)) t.check("FLAG & GRAB: why not", false, JSON.stringify(await g(`({ why: ${PZ}.debug.R.why, flags: [...${PZ}.debug.R.flags.entries()], me: ctx.car.pos })`)));
  if (grab.every(Boolean)) t.check("FLAG & GRAB done: the plan's line goes on both screens", (await Promise.all(both.map(p => p.game(`!${PZ}.plan.M.on`)))).every(Boolean));
  if (grab.every(Boolean)) t.check(`FLAG & GRAB: 15 + 15 (host +${(await coins(Hp)) - h0}, guest +${(await coins(A)) - g0})`, (await coins(Hp)) - h0 === 15 && (await coins(A)) - g0 === 15);
  const crewG = await Promise.all(both.map(p => p.until(`!!${CR}.current() && ${CR}.current().why === "FLAG & GRAB"`, `${p.label}: partners for the FLAG & GRAB`, 40000)));
  if (crewG.every(Boolean)) t.check("…and they're partners (one crew)", true);

  // ── 🍌 GETAWAY PEELS: the guest rides with the host; the host is chased; a peel spins a cruiser ──
  await calm(); await all(p => p.frames(10));
  await A.game(`ctx.party._debug.place(406, 1.75, 0)`); await g(`ctx.party._debug.place(400, 1.75, 0)`);
  await all(p => p.frames(10));
  await g(`(${D}.L.grace = 0, ctx.law.startChase("SPEEDING", { msg: "🚨" }))`);
  if (!await Hp.until(`ctx.law.chasing && ${D}.L.units.some(u => u.mode === "chase" && u.car)`, "host: chased, a cruiser behind", 30000)) return;
  const why = await A.game(`ctx.openworld.ride(${HU})`);
  if (!await A.until(`ctx.openworld.riding === ${HU}`, "guest rides in the host's car", 30000)) { t.check("ride", false, String(why)); return; }
  if (!await A.until(`${PZ}.peelOk`, "guest: 🍌 PEEL is offered (her driver's being chased)", 30000)) return;
  t.check("…the 🍌 PEEL touch button exists", await A.L(`!!document.getElementById("tx_pzPeel")`));
  await A.game(`${PZ}.peel()`);
  if (await Hp.until(`${D}.L.units.some(u => u.car && u.car.hit)`, "host: a cruiser behind her spins out", 30000)) t.check("a peel from the passenger spins out a cruiser on the DRIVER's screen", true);
  await A.game(`(ctx.openworld.hopOut(), true)`);
  await A.until(`!ctx.openworld.riding`, "guest hops out", 20000);
  await calm(); await all(p => p.frames(10));

}

/** OUT AGAIN, every way (ci/partnerfix): the helpers partners4 + partners6 share; Player law starts OFF (the default). */
async function wayOut(k) {
  const { t, both, all } = k;
  const CELL = `ctx.law._dbg.jail && ctx.law._dbg.jail() && ctx.law._dbg.jail().phase === "cell" && !!document.querySelector("#lawBail")`;
  const OUT = `ctx.state === "playing" || (ctx.state === "footRun" && ctx.foot.phase === "walk")`;
  const PV = `ctx.careers.debug.pvp.PV`, CS = `ctx.careers.debug.S()`;
  /** Press through whatever is up, as a player would: a free answer to a question, the next line — never into the cell's card. */
  const press = async (p, untilCode, label, max = 500) => {
    for (let i = 0; i < max; i++) {
      if (await p.game(untilCode)) return true;
      const picked = await p.L(`(() => { const o = [...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden"); if (!o.length) return false;
        (o.find(b => !/💰|[Pp]lea|[Bb]ribe|costs/.test(b.textContent)) || o[0]).click(); return true; })()`);
      if (!picked && await p.L(`!!document.querySelector("#dialog.open") || !document.querySelector("#screen") || document.querySelector("#screen").classList.contains("hidden")`)) await p.page.keyboard.press("Enter");
      await p.frames(3);
    }
    t.check(`${p.label}: ${label}`, false, "never reached · state " + await p.game(`ctx.state`));
    return false;
  };
  const court = async (p, label) => {
    await p.L(`document.querySelector("#lawCourtBtn").click()`);
    if (!await p.until(`ctx.state === "lawCourt"`, `${label}: to court`, 30000)) return false;
    return press(p, OUT, `${label}: through the hearing, back in the world`);
  };
  await all(p => p.game(`(${D}.FORCE.quietCourt = true, ${D}.FORCE.verdict = "fine", ctx.careers.debug.K.force.shabbos = false, ${CS}.pl = "off", ${CS}.plNext = "", true)`));
  return { CELL, OUT, PV, CS, press, court };
}

async function crew(k) {
  const { t, g, Hp, A, both, all, talk, coins, calm, warn, HU, GU } = k;
  let h0 = 0, g0 = 0;
  // ── another feature's crime for the crew (ci/bankfriends' bank job): ctx.law.partners.crime → law:crew results ──
  await all(p => p.L(`(window.__lc = [], import("./js/core/ctx.js").then(m => m.on("law:crew", e => __lc.push(e))), true)`));
  for (const p of both) { await p.game(`(() => { if (ctx.foot.active) ctx.foot.end("test"); if (ctx.state !== "playing") L3.setState("playing"); return true; })()`); await p.frames(4); }
  await g(`ctx.party._debug.place(400, 1.75, 0)`); await A.game(`ctx.party._debug.place(412, -1.75, 0)`);
  await all(p => p.frames(12));
  const job = `{ id: "heist:test1", crew: [${HU}, ${GU}], charge: "BANK HEIST (WITH A BANANA)", heat: 2 }`;
  await all(p => p.game(`(${D}.L.grace = 0, ctx.law.partners.crime(${job}))`));
  t.check("crime(): both chased at ≥ 2★", (await g(`ctx.law.wanted`)) >= 2 && (await A.game(`ctx.law.wanted`)) >= 2);
  t.check("…idempotent per id (a second call is a no-op)", await g(`ctx.law.partners.crime(${job}) === true && ${D}.L.chase && ${D}.L.chase.charges.length === 1`));
  const jc = await Promise.all(both.map(p => p.until(`!!${CR}.current() && /BANK HEIST/.test(${CR}.current().why)`, `${p.label}: the bank crew are partners`, 40000)));
  if (jc.every(Boolean)) t.check("…one crew for the job", true);
  await A.game(`ctx.party._debug.place(520, -1.75, 0)`);      // (not beside her when she's caught: stopping beside her = cuffed too)
  await Hp.L(`import("./js/core/save.js").then(m => (m.wallet.spend(Math.max(0, m.wallet.coins - 300)), true))`);      // (less in her pocket than the court's fine)
  const bank0 = await coins(Hp);
  await g(`ctx.law.arrest(["BANK HEIST (WITH A BANANA)"], { skipCinematic: true })`);
  if (await Hp.until(`window.__lc.some(e => e.id === "heist:test1" && e.result === "busted")`, "host: law:crew busted", 30000)) t.check("the arrested member's screen reports busted", true);
  await A.game(`(() => { const L = ${D}.L; L.units.length = 0; if (L.chase) { L.chase.reinfT = 1e9; L.chase.evade = 0.99; } return true; })()`);
  if (await A.until(`window.__lc.some(e => e.id === "heist:test1" && e.result === "ok")`, "guest: law:crew ok (she got away)", 60000)) t.check("the member who got away reports ok", true);
  const { CELL, press, court } = await wayOut(k);
  // Player law off. A bank job on the sheet: the court's fine is taken at the BOOKING (heist › clawback, 500, never into debt), so a wallet
  //     of 300 can't make bail — the button says so and she stays; the judge is the way out, and it costs what she has
  if (!await press(Hp, CELL, "the cell")) return;
  t.check(`booked for the bank: the fine takes what she has, never into debt (💰${bank0} → ${await coins(Hp)})`, bank0 < 500 && (await coins(Hp)) === 0);
  t.check("…so bail is out of reach, and the card says so", await g(`document.querySelector("#lawBail").classList.contains("locked") && /can't make bail/.test(document.querySelector("#lawBail").textContent)`));
  await t.L(`document.querySelector("#lawBail").click()`); await Hp.frames(10);
  t.check("…pressing it leaves her in the cell, the card still up", await g(CELL));
  if (!await court(Hp, "broke, Player law off")) return;
  t.check("broke, Player law off: through court, back in the world, the slate clean", await g(`ctx.law.warrants.length === 0`), await g(`ctx.state + " " + JSON.stringify(ctx.law.warrants)`));
}

async function together(k) {
  const { t, g, Hp, A, both, all, coins, calm, HU, GU } = k;
  const { CELL, OUT, PV, CS, press, court } = await wayOut(k);
  // caught TOGETHER with Player law ON (both ask for nobody, nobody answers): one bails out, the other sees the judge
  await all(p => p.game(`(${CS}.pl = "all", true)`));
  await Hp.L(`import("./js/core/save.js").then(m => (m.wallet.add(3000), true))`);
  for (const p of both) { await p.game(`(() => { if (ctx.foot.active) ctx.foot.end("test"); if (ctx.state !== "playing") L3.setState("playing"); return true; })()`); await p.frames(4); }
  await g(`ctx.party._debug.place(400, 1.75, 0)`); await A.game(`ctx.party._debug.place(409, 1.75, 0)`);
  await calm(); await all(p => p.frames(12));
  const job2 = `{ id: "test:van", crew: [${HU}, ${GU}], charge: "GRAND THEFT MINIVAN", heat: 2 }`;
  await all(p => p.game(`(${D}.L.grace = 0, ctx.law.partners.crime(${job2}))`));
  for (const p of both) if (!await p.until(`!!${CR}.current() && /MINIVAN/.test(${CR}.current().why) && ${CR}.current().phase === "wanted"`, `${p.label}: partners for the van`, 40000)) return;
  await all(p => p.game(`ctx.law.arrest(["GRAND THEFT MINIVAN"])`));
  const cells = await Promise.all(both.map(p => press(p, CELL, "together → the cell").then(r => r && p.game(`(ctx.law._dbg.jail().courtT = 600, true)`))));      // (court's clock held while the other page catches up)
  if (!cells.every(Boolean)) return;
  for (const [p, o] of [[Hp, GU], [A, HU]]) if (!await p.until(`${CR}.debug.cell().includes(${o})`, `${p.label} sees her cellmate`, 60000)) return;
  for (const p of both) t.check(`${p.label}, Player law on: the arrest opened her docket`, await p.game(`!!${PV}.docket && !${PV}.docket.closed`));
  const b0 = await coins(Hp), bail = await g(`ctx.law._dbg.jail().j.bail`);
  await t.L(`document.querySelector("#lawBail").click()`);
  if (!await Hp.until(OUT, "caught together, Player law on: out on bail", 60000)) return;
  t.check(`out on bail, back in the world, still WANTED (💰${b0} − ${bail} → ${await coins(Hp)})`, (await coins(Hp)) === b0 - bail && await g(`ctx.law.warrants.includes("GRAND THEFT MINIVAN")`));
  if (!await court(A, "her partner, Player law on")) return;
  t.check("her partner, Player law on: through court with no official on the case, back in the world, the docket closed", await A.game(`${PV}.docket.closed === true && ctx.law.warrants.length === 0`));

  // the bail comes up: booked again with the open warrant → the judge, Player law still on
  await g(`(() => { if (ctx.foot.active) ctx.foot.end("test"); if (ctx.state !== "playing") L3.setState("playing"); return true; })()`); await calm(); await Hp.frames(6);
  await g(`ctx.law.arrest(["SPEEDING"])`);
  if (!await press(Hp, CELL, "booked again")) return;
  t.check("the bailed charge is on the new sheet", await g(`ctx.law._dbg.jail().j.charges.includes("GRAND THEFT MINIVAN")`));
  if (!await court(Hp, "after bail, Player law on")) return;
  t.check("after bail, Player law on: through court, back in the world, the slate clean + the docket closed", await g(`${PV}.docket.closed === true && ctx.law.warrants.length === 0`));
}

async function ring(k) {
  const { t, g, Hp, A, both, all, talk, coins, calm, warn, HU, GU } = k;
  let h0 = 0, g0 = 0;
  // ── 🔔 RING & SNEAK: Lakewood; the guest sneaks into a house, the host rings the bell ──
  for (const p of both) {
    await p.game(`(() => { if (ctx.foot.active) ctx.foot.end("test"); if (ctx.state !== "playing") L3.setState("playing"); return true; })()`);
    await p.frames(4);
    await p.game(`(ctx.town.load("lakewood"), true)`);
    if (!await p.until(`ctx.town.loaded("lakewood")`, `${p.label}: Lakewood's models`, 120000)) return;
    await p.game(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })`);
    if (!await p.until(`ctx.town.active && ctx.town.id === "lakewood"`, `${p.label}: in Lakewood`, 60000)) return;
    await p.game(`ctx.foot.start("parked")`);
    if (!await p.until(`ctx.state === "footRun" && ctx.foot.phase === "walk" && ctx.homes.homes().length > 0`, `${p.label}: walking in town`, 60000)) return;
  }
  await all(p => p.game(`(ctx.party._debug.N.bcLog = [], true)`));
  await all(p => p.game(`(${PZ}.debug.resetCaps(), ctx.homes.debug.scene && ctx.homes.debug.scene("ordinary"), ctx.homes.debug.force.noCatch = true, true)`));   // (everybody home: features/homes' households keep a schedule)
  const hi = 3;
  const key = await A.game(`(() => { const h = ctx.homes.homes()[${hi}]; ctx.foot.debug.F.pos.set(h.ap.x, 0.05, h.ap.z); return h.key; })()`);
  await A.frames(4);
  await A.game(`ctx.homes.enter(${hi}, "sneak", "door")`);
  if (!await A.until(`ctx.state === "interior" && ctx.homes.house && ctx.homes.house.mode !== "guest"`, "guest sneaks in", 60000)) return;
  if (!await Hp.until(`${PZ}.palInside(${JSON.stringify(key)}) === ${GU}`, "host: knows her friend is inside that house", 30000)) return;
  h0 = await coins(Hp); g0 = await coins(A);
  await A.L(`window.__rung = 0; import("./js/core/ctx.js").then(m => m.on("partners:rung", e => { window.__rung = e.n; }))`);
  t.check("the bell rings", await g(`${PZ}.ring(${JSON.stringify(key)})`));
  if (!await A.until(`window.__rung > 0`, "guest: everyone inside heads for the door", 30000)) return;
  t.check(`…the residents are distracted on HER screen (${await A.L(`window.__rung`)})`, true);
  await A.L(`import("./js/features/interiors/engine.js").then(m => m.current().leave())`);
  const ring = await Promise.all([Hp.until(`${PZ}.debug.R.ring >= 1`, "host: CLEAN JOB", 60000), A.until(`${PZ}.debug.R.ring >= 1`, "guest: CLEAN JOB", 60000)]);
  if (!ring[0]) {
    const nd = `(() => { const N = ctx.party._debug.N; return { slim: N.slim | 0, bcBig: N.bcBig | 0, bcLost: N.bcLost | 0, maxLen: N.maxLen | 0, state: ctx.state, mode: ctx.G && ctx.G.mode, xk: Object.keys(N.xk || {}) }; })()`;
    console.log("   RING bcLog host", JSON.stringify(await g(`(() => { const N = ctx.party._debug.N, p = ctx.party.peer(${GU}); return { log: N.bcLog, peer: p && { bcSeen: p.bcSeen, q: p.q, si: p.si, age: Math.round(performance.now() - p.lastRecv), m: p.m, aid: p.aid }, members: ctx.party.members(), act: ctx.party.activity && ctx.party.activity.k }; })()`)).slice(0, 1500));
    console.log("   RING bc guest", JSON.stringify(await A.game(`(() => { const N = ctx.party._debug.N; return { nonce: N.bcNonce, bcast: N.bcast.map(b => [b.n, b.k, b.sent]), log: N.bcLog, si: N.si, seq: N.seq }; })()`)).slice(0, 1500));
    console.log("   RING diag host", JSON.stringify(await g(nd)), JSON.stringify(await g(`(() => { const R = ${PZ}.debug.R; return { rang: R.rang, ring: R.ring }; })()`)));
    console.log("   RING diag guest", JSON.stringify(await A.game(nd)), JSON.stringify(await A.game(`(() => { const R = ${PZ}.debug.R; return { rung: R.rung, ring: R.ring }; })()`)));
  }
  if (ring.every(Boolean)) t.check(`RING & SNEAK out clean: 10 + 10 (host +${(await coins(Hp)) - h0}, guest +${(await coins(A)) - g0})`, (await coins(Hp)) - h0 === 10 && (await coins(A)) - g0 === 10);
}

module.exports = { pairTest, dares, crew, together, ring };
