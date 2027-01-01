// 🦹 CRIME WITH FRIENDS — THE LEFTOVERS (ci/crime-friends): two real pages in one group against the LOCAL relay.
//   BAIL ANYWHERE  a friend alone in Lakewood's cell; I'm at Midwood's precinct: the desk offers her bail ("I'll phone it
//                  through"), I pay HER bail from MY wallet, she walks out of Lakewood's door, her wallet untouched
//   SEE IT         her ⚠️ look / her chase in a town show on my screen: a bubble over her (the moment), the cop on foot
//                  running after her where her screen has him
//   THE LOOKOUT    ✋ 👀 KEEP WATCH beside her → her lookout: the first cop who'd have seen her is spotted ("Psst — COP!",
//                  on both screens) and it doesn't count; past that the law's own rules; her chase → MY chase too
//                  (KEEPING LOOKOUT) → partners (law/crew.js)
//   TAKEN IN       caught together: on my screen she's cuffed beside me in the arrest scene / the walk up the precinct
//                  steps (crew.js escort) · in the cell she wears HER salon hairdo, not the plain sheitel
// Waits are in GAME frames (scripts/lib/party3d.js).
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + (process.pid % 20000);
const Q0 = `&enable=party,foot,town,atmos,openworld,heist,partners,crime&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const CR = `ctx.law.crew`, LK = `ctx.partners.debug.lookout`;
const CELL = `ctx.law._dbg.jail && ctx.law._dbg.jail() && ctx.law._dbg.jail().phase === "cell" && !!document.querySelector("#lawEsc")`;

module.exports = {
  name: "crimefriends",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: { width: 1280, height: 720 },
  query: Q0,
  save2d: { totalCoins: 900, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(10 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("crimefriends threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of guests) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

async function body(t, guests) {
  const g = t.game, Hp = hostPage(t);
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "▶ PLAY: her run starts", 120000);
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return;
  const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`), HU = JSON.stringify(hostUid);
  const A = await guestPage(t, "guest", { totalCoins: 700, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend", luluHairStyle: "bouncy" }, `${Q0}&party=${code}&with=${hostUid}`);
  guests.push(A);
  if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "guest joins Free Roam", 240000)) return;
  const guestUid = await A.game(`ctx.party.uid`), GU = JSON.stringify(guestUid);
  const both = [Hp, A], all = fn => Promise.all(both.map(fn));
  const coins = p => p.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  // (nothing bumps into anyone; the BUSTED meter held at 0 until the test arrests them itself)
  for (const p of both) await p.game(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(99999), ctx.law._dbg.FORCE.quietCourt = true,
      window.__noBust = setInterval(() => { const L = ctx.law._dbg.L; if (L.chase && !window.__bustOk) L.chase.bust = 0;
        const fc = ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.chase; if (fc && !fc.giveUp) fc.stunT = 3; }, 10), true)`);
  // (…and a cop on foot stands where he started — "stunned": on a slow CI machine he caught her before the other screen looked)
  await all(p => p.L(`import("./js/features/law/crew.js").then(m => { m.CREW_TUNE.waitCell = 3600; return true; })`));
  const enter = async (p, town, exitS = null) => {
    if (await p.game(`!!(ctx.town.active && ctx.town.id !== "${town}")`)) { await p.game(`(ctx.town.leave("quiet"), true)`); await p.frames(10); }
    await p.game(`(ctx.town.load("${town}"), true)`);
    if (!await p.until(`ctx.town.loaded("${town}")`, `${p.label}: ${town}'s models`, 120000)) return false;
    if (await p.game(`ctx.state !== "playing"`)) { await p.game(`(ctx.foot.active && ctx.foot.end && ctx.foot.end("test"), true)`); await p.until(`ctx.state === "playing"`, `${p.label}: back in the car`, 30000); }
    await p.game(`ctx.town.enter({ town: "${town}", exitS: ${exitS != null ? exitS : `ctx.town.exitOf("${town}")`}, speed: 0 })`);
    return p.until(`ctx.town.active && ctx.openworld.zone === "${town}"`, `${p.label}: in ${town}`, 40000);
  };
  const walk = async (p, dx) => {
    if (await p.game(`ctx.state !== "footRun"`)) { await p.game(`ctx.foot.start("parked")`); if (!await p.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, `${p.label}: on foot`, 60000)) return false; }
    await p.game(`(() => { const sp = ctx.town.spot("bank"), F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 3 + sp.ux * ${dx}, 0.05, sp.z + sp.nz * 3 + sp.uz * ${dx}); F.vel.set(0, 0, 0); return true; })()`);
    return true;
  };
  const talk = async (p, untilCode, label, max = 400) => {
    for (let i = 0; i < max; i++) {
      if (await p.game(untilCode)) return true;
      const opts = await p.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
      if (opts.length) {
        const idx = opts.findIndex(o => !/💰|Plea|plea|[Bb]ribe|costs/.test(o));
        await p.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${Math.max(0, idx)}].click()`);
        await p.frames(3); continue;
      }
      if (await p.L(`!!document.querySelector("#dialog.open") || !document.querySelector("#screen") || document.querySelector("#screen").classList.contains("hidden")`)) await p.page.keyboard.press("Enter");
      await p.frames(3);
    }
    t.check(`${p.label}: ${label}`, false, "never reached: " + untilCode + " · state " + await p.game(`ctx.state`));
    return false;
  };
  const calm = () => all(p => p.game(`(() => { if (ctx.foot.dropChase) ctx.foot.dropChase(); if (ctx.law._dbg.L.chase) ctx.law.standDown("test"); ctx.law.clearHeat("", { lowKey: false }); ctx.crime.debug.CR.sus = {}; return true; })()`));

  // ══ 1. BAIL ANYWHERE: she's alone in Lakewood's cell, I'm at Midwood's precinct ══
  for (const p of both) if (!await enter(p, "lakewood")) return;
  const from = +(process.env.CRIMEFRIENDS_FROM || 1);      // (a developer's shortcut: CRIMEFRIENDS_FROM=3 starts at the lookout)
  if (from <= 1) {
  await A.game(`ctx.law.arrest(["LOITERING NEAR A KNISH"], { skipCinematic: true })`);
  if (!await talk(A, CELL, "guest → Lakewood's cell (alone)")) return;
  await A.game(`(ctx.law._dbg.jail().courtT = 900, true)`);
  if (!await enter(Hp, "midwood")) return;
  if (!await Hp.until(`${CR}.friendsInside(true).some(f => f.uid === ${GU} && f.bail > 0)`, "host in Midwood: knows her friend's in a cell somewhere + the bail", 30000)) return;
  const fr = (await g(`${CR}.friendsInside(true)`)).find(f => f.uid === guestUid);
  t.check(`…not in THIS building (Midwood) — in ${fr.where}`, !(await g(`${CR}.friendsInside()`)).length && fr.here === false && /Lakewood/.test(fr.where), JSON.stringify(fr));
  const h0 = await coins(Hp), g0 = await coins(A);
  const r = await g(`${CR}.bailOut(${GU})`);
  t.check("bail paid at another town's desk (phoned through)", r === "", r);
  if (!await A.until(`ctx.state === "footRun"`, "guest: bailed out → out of Lakewood's precinct door", 60000)) return;
  await Hp.frames(30);
  const h1 = await coins(Hp), g1 = await coins(A);
  t.check(`the host paid exactly her bail (💰${fr.bail}: ${h0} → ${h1}), her wallet untouched (${g0} → ${g1})`, h0 - h1 === fr.bail && g1 === g0);
  await calm();
  // (back to HER copy of Lakewood — the lap repeats, and from Midwood the next Lakewood exit is another lap's)
  if (!await enter(Hp, "lakewood", await A.game(`ctx.town.debug.S.exitS`))) return;
  }

  // ══ 2. SEE IT: her crime in town shows on my screen ══
  await t.L(`import("./js/core/ctx.js").then(m => { window.__fm = []; m.on("crime:friendMoment", e => window.__fm.push(e)); return true; })`);
  if (!await walk(Hp, -2) || !await walk(A, 2)) return;
  if (from <= 2) {
  await all(p => p.frames(30));
  await A.game(`(ctx.crime.debug.force.cop = true, true)`);
  t.check("her first jaywalk a cop sees: a ⚠️ look", await A.game(`ctx.crime.debug.footCrime("jaywalk", "SERIAL JAYWALKING")`) === "warn");
  t.check("…and I see the moment (a bubble over her: a cop saw that)", await Hp.until(`window.__fm.some(e => e.code === 1)`, "host: the warn moment", 20000));
  t.check("her second: the chase", await A.game(`ctx.crime.debug.footCrime("jaywalk", "SERIAL JAYWALKING")`) === "chase");
  // (the bubble goes over her figure when it's on my screen — a slow machine can have her hidden for that frame)
  t.check("…the RUN moment on my screen", await Hp.until(`window.__fm.some(e => e.code === 2)`, "host: the chase moment", 20000), JSON.stringify(await g(`window.__fm`)));
  await A.frames(20);
  const copHers = await A.game(`(o => o && { x: o.position.x - ctx.foot.pos.x, z: o.position.z - ctx.foot.pos.z })(ctx.foot.chaser)`);
  const seenCop = await Hp.until(`ctx.crime.debug.show.cops().some(c => c.uid === ${GU})`, "host: her cop on foot drawn", 20000);
  const copMine = seenCop ? (await g(`ctx.crime.debug.show.cops()`)).find(c => c.uid === guestUid) : null;
  t.check("I see the cop running after her, where her screen has him (from her)", !!copHers && !!copMine && copMine.dx != null && Math.hypot(copMine.dx - copHers.x, copMine.dz - copHers.z) < 6, JSON.stringify({ copHers, copMine }));
  t.check("…and I'm not in it (no chase of mine, no crew)", await g(`!ctx.foot.chasing && !ctx.law.chasing && ${CR}.current() === null`));
  await Hp.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", "crimefriends-see.png") }).catch(() => { });
  await calm();
  t.check("her cop gone from my screen when he gives up", await Hp.until(`!ctx.crime.debug.show.cops().length`, "host: cop puppet gone", 30000));
  await A.until(`!ctx.foot.debug.F.chase`, "guest: her cop has walked off", 30000);
  }

  // ══ 3. THE LOOKOUT ══
  if (!await walk(Hp, 0.4) || !await walk(A, 1.8)) return;
  await all(p => p.frames(20));
  const spot = `ctx.foot.spots().find(s => s.short === "KEEP WATCH")`;
  if (!await Hp.until(`(s => !!s && /KEEP WATCH for Latke Legend/.test(s.label()))(${spot})`, "host beside her: ✋ 👀 KEEP WATCH for her", 30000)) { console.log("    why:", await g(`${LK}.why()`), await g(`JSON.stringify({ c: !!${LK}.candidate(), cand: !!${LK}.W.cand, spot: !!${LK}.W.spot, err: ${LK}.W.err, shorts: ctx.foot.spots().map(s => s.short), f: ctx.time })`)); return; }
  await g(`(${spot}.act(), true)`);
  await A.game(`(ctx.crime.debug.force.cop = true, ctx.crime.debug.CR.sus = {}, true)`);
  t.check("I'm her lookout (my objective line says so)", await Hp.until(`!!${LK}.W.watch && ${LK}.W.watch.uid === ${GU} && !!document.querySelector(".lookout-chip")`, "host: watching, the line on screen", 20000));
  if (!await A.until(`(l => !!l && l.uid === ${HU})(ctx.partners.lookout())`, "guest: knows who's keeping watch", 20000)) return;
  // (the friend's line blinks: the watch isn't over for it, and the time at the post goes on counting)
  // (she hears of him the moment his word comes; since when he's at his post she writes down on her next step: wait for that, it was read before)
  if (!await A.until(`${LK}.W.since.get(${HU}) != null`, "guest: since when he's been there", 20000)) return;
  { const s0 = await A.game(`${LK}.W.since.get(${HU})`); await A.game(`(ctx.party._debug.blink(), true)`); await Hp.frames(50); await g(`(ctx.party._debug.blink(), true)`); await all(p => p.frames(60)); await A.until(`(l => !!l && l.uid === ${HU})(ctx.partners.lookout())`, "guest: he's there again", 20000);
    t.check("both lines blink: he goes on keeping watch, his time at the post too", await g(`!!${LK}.W.watch && ${LK}.W.watch.uid === ${GU}`) && s0 != null && await A.game(`${LK}.W.since.get(${HU})`) === s0, JSON.stringify([s0, await A.game(`${LK}.W.since.get(${HU})`)])); }
  // ── 💰 THE LOOKOUT'S CUT: out of her pay, never on top; my own daily cap ──
  await A.until(`(() => { const t0 = ${LK}.W.since.get(${HU}); return t0 != null && ctx.time - t0 > ${LK}.LOOK.postSec + 0.5; })()`, "guest: her lookout has been at his post a while", 60000);
  const day = d => `(() => { const S = ctx.crime.debug.SAVE; ctx.crime.paidToday("jaywalk"); S.paid.jaywalk = ${d}; if (S.work) S.work.jaywalk = ${d}; return true; })()`;
  await A.game(day(0)); await g(day(0));
  const pa0 = await coins(A), ph0 = await coins(Hp);
  const paid = await A.game(`ctx.crime.debug.pay("jaywalk", 10, 12)`);
  if (!await Hp.until(`ctx.crime.debug.log.some(e => e.ev === "cut" && e.kind === "jaywalk")`, "host: the cut arrives", 30000)) return;
  await A.until(`${LK}.W.held.size === 0`, "guest: the cut settled", 30000);
  await all(p => p.frames(10));
  const pa1 = await coins(A), ph1 = await coins(Hp);
  t.check(`her crime paid 10: she keeps 8, her lookout gets 2 — together exactly 10 (${pa0}→${pa1}, ${ph0}→${ph1})`, paid === 10 && pa1 - pa0 === 8 && ph1 - ph0 === 2);
  t.check("…the cut is on the lookout's own jaywalking ledger (his cap)", await g(`ctx.crime.paidToday("jaywalk")`) === 2);
  t.check("…his line says so (no pop-up)", /\+2 your cut/.test(await g(`(document.querySelector(".lookout-chip") || {}).textContent || ""`)));
  // the lookout already at his cap: he gets nothing, she keeps it all
  await A.game(day(0)); await g(day(72));
  const pa2 = await coins(A), ph2 = await coins(Hp);
  await A.game(`ctx.crime.debug.pay("jaywalk", 10, 12)`);
  await A.until(`${LK}.W.held.size === 0`, "guest: the capped cut settled", 30000);
  await all(p => p.frames(20));
  const pa3 = await coins(A), ph3 = await coins(Hp);
  t.check(`the lookout at his own cap: she keeps all 10, he gets 0 (${pa2}→${pa3}, ${ph2}→${ph3})`, pa3 - pa2 === 10 && ph3 === ph2);
  // an older copy of the game as the lookout (it never answers): after a while it all comes back to her
  await A.game(day(0)); await g(day(0));
  await g(`(window.__bc0 = ctx.party.broadcast, ctx.party.broadcast = (k, ...a) => (/^pzl/.test(k) ? undefined : window.__bc0(k, ...a)), true)`);
  const pa4 = await coins(A), ph4 = await coins(Hp);
  await A.game(`ctx.crime.debug.pay("jaywalk", 10, 12)`);
  await A.until(`${LK}.W.held.size === 0`, "guest: no answer — the held cut comes back", 120000);
  await all(p => p.frames(10));
  const pa5 = await coins(A), ph5 = await coins(Hp);
  t.check(`a lookout on an older copy (no answer): she gets all 10 back, he 0 (${pa4}→${pa5}, ${ph4}→${ph5})`, pa5 - pa4 === 10 && ph5 === ph4);
  // the group is over while the cut is still held (he left at once): it's hers, right away — not gone with him
  await A.game(day(0));
  const pa6 = await coins(A);
  await A.game(`(ctx.crime.debug.pay("jaywalk", 10, 12), window.__p0 = ctx.party, ctx.party = Object.create(window.__p0, { active: { value: false } }), true)`);
  await A.frames(8);
  const pa7 = await coins(A);
  await A.game(`(ctx.party = window.__p0, true)`);
  t.check(`the group ends with her cut still held: she has all 10 (${pa6}→${pa7})`, pa7 - pa6 === 10);
  await g(`(ctx.party.broadcast = window.__bc0, true)`);
  await A.game(day(0)); await g(day(0));

  await g(`(window.__fm = [], true)`);
  t.check("the first cop who'd have seen her: the lookout spots him — it doesn't count", await A.game(`ctx.crime.debug.footCrime("jaywalk", "SERIAL JAYWALKING")`) === ""
    && await A.game(`ctx.crime.debug.log.some(e => e.ev === "covered")`));
  t.check("…my screen hears my own whistle (the moment)", await Hp.until(`window.__fm.some(e => e.code === 5)`, "host: the whistle", 20000));
  t.check("past that, the law's own rules: a ⚠️ look", await A.game(`ctx.crime.debug.footCrime("jaywalk", "SERIAL JAYWALKING")`) === "warn");
  const third = await A.game(`ctx.crime.debug.footCrime("jaywalk", "SERIAL JAYWALKING")`);
  t.check("…then her chase", third === "chase", JSON.stringify({ third, log: await A.game(`ctx.crime.debug.log.slice(-3)`), chase: await A.game(`(c => c && { giveUp: c.giveUp, t: c.t })(ctx.foot.debug.F.chase)`), law: await A.game(`({ c: !!ctx.law.chasing, f: !!ctx.law.fugitive, w: ctx.law.wanted })`) }));
  if (!await Hp.until(`ctx.foot.chasing`, "host (the lookout): in the chase too", 30000)) return;
  t.check("…on my own charge (KEEPING LOOKOUT)", await g(`(ctx.foot.debug.F.chase.charges || []).includes("KEEPING LOOKOUT")`));
  for (const p of both) if (!await p.until(`!!${CR}.current() && ${CR}.current().mates.length === 1`, `${p.label}: partners (one wanted level)`, 60000)) return;

  // ══ 4. TAKEN IN TOGETHER: she's beside me in the arrest + the ride-in; her hairdo in the cell ══
  await g(`(window.__esc = new Set(), setInterval(() => { const e = __lulu3d.ctx.law.crew.debug.escorts(); for (const k in e) for (const u of e[k]) window.__esc.add(k + ":" + u); }, 30), true)`);
  await g(`(ctx.clothes.give("lk_blouse"), ctx.clothes.wear({ top: "lk_blouse" }), true)`);          // (something of my own on: she wore MY clothes in this scene)
  await g(`(() => { const F = ctx.foot.debug.F; ctx.foot.dropChase(); return ctx.law.arrest(["SERIAL JAYWALKING", "KEEPING LOOKOUT"], { onFoot: true, x: F.pos.x, z: F.pos.z, h: ctx.foot.facing || 0 }); })()`);
  await A.frames(10);
  await A.game(`(ctx.foot.dropChase(), ctx.law.arrest(["SERIAL JAYWALKING"], { skipCinematic: true }))`);
  if (await Hp.until(`(${CR}.debug.escorts().arrest || []).includes(${GU})`, "host: she's beside me in the arrest scene", 30000)) {
    const look = await g(`(${CR}.debug.escortLook(${GU}) || {}).top`); t.check("…in HER clothes (the sky-blue top), not my blouse", String(look).toLowerCase() === "#4fc3f7", look);
    await Hp.frames(40);
    await Hp.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", "crimefriends-arrest.png") }).catch(() => { });
  }
  const okCells = await Promise.all([talk(Hp, CELL, "host: arrest → precinct → the cell"), talk(A, CELL, "guest: booked → the cell")]);
  if (!okCells.every(Boolean)) return;
  const esc = await g(`[...window.__esc]`);
  t.check("she's cuffed beside me on the way in (the arrest scene / the precinct steps)", esc.some(k => k.endsWith(":" + guestUid)), JSON.stringify(esc));
  t.check("…and nobody's drawn there once we're inside", await g(`Object.keys(${CR}.debug.escorts()).length === 0`));
  await all(p => p.game(`(() => { const j = ctx.law._dbg.jail(); if (j && j.phase === "cell") j.courtT += 240; return true; })()`));
  if (!await Hp.until(`${CR}.debug.cell().includes(${GU})`, "host: my partner in the cell", 30000)) return;
  const hair = await Hp.until(`(m => !!m && m.key === "luluPerson_bouncy")(${CR}.debug.C.cell.mates.get(${GU}))`, "host: her salon hairdo in the cell", 60000);
  t.check("in the cell she wears HER salon hairdo (bouncy), not the plain sheitel", hair, await g(`(m => m && m.key)(${CR}.debug.C.cell.mates.get(${GU}))`));
  await Hp.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", "crimefriends-cell.png") }).catch(() => { });
}
