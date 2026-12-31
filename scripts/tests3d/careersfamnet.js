// 🤝 FRIENDS IN THE FAMILY + OPT-IN TURF BETWEEN PLAYERS (roadmap 64 stage 6, slice 5; careers/famnet.js + famfriends.js;
// plan §19.3 + §19.6). Two pages in a 🎉 group (Free Roam), FRIENDS (cards + a shared secret, what the 🤝 handshake ends
// with), on foot in Midwood 2 m apart. Client-only: the group's own wire.
//   1. the host is a Don and names her family (picked from a list); the friend isn't family → ✋ 🤝 MAKE … FAMILY
//   2. the friend's ✋ 🤝 JOIN … → her yes → both saves keep it; nothing else changes (no coins, no items)
//   3. the friend leaves (free, instant) and becomes a Don of her own; TURF needs BOTH Dons (10 minutes each)
//   4. turf on both → ✋ 🍽️ SIT-DOWN WITH … → the other's ✋ 🍽️ SIT DOWN → each picks on her own device → the same result on
//      both: the winner +1 standing (family service points), the block in the winner's colour on the loser's map; wallets as
//      they were; the same Dons again the same day: "We JUST ate."
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 32000 + ((process.pid + 173) % 20000);
const Q0 = `&enable=party,foot,town,atmos,openworld,homes,interiors,together,clothes,careers,places,law,phone,earn,hustle,world,storefronts,friends&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;

module.exports = {
  name: "careersfamnet",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: { width: 844, height: 390 },
  query: Q0,
  save2d: { totalCoins: 900, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(10 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("careersfamnet threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of guests) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};

async function body(t, guests) {
  const g = t.game, Hp = hostPage(t);
  const D = `ctx.careers.debug`, FN = `ctx.careers.debug.famnet`;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000);
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return;
  await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
  const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`);
  const B = await guestPage(t, "friend", { totalCoins: 400, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] }, `${Q0}&party=${code}&with=${hostUid}`, { width: 844, height: 390 });
  guests.push(B);
  if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "the friend joins Free Roam", 240000)) return;
  if (!await B.until(`!ctx.party.joining`, "the friend's join teleport is done", 60000)) return;
  // friends: swap cards + one shared secret
  const card = P => P.L(`import("./js/features/friends/handshake.js").then(m => m.myCard())`);
  const ca = await card(Hp), cb = await card(B);
  const secret = await t.L(`import("./js/features/friends/crypto.js").then(m => m.b64(crypto.getRandomValues(new Uint8Array(32))))`);
  await t.L(`import("./js/features/friends/store.js").then(m => m.addFriend(${JSON.stringify(cb)}, ${JSON.stringify(secret)}))`);
  await B.L(`import("./js/features/friends/store.js").then(m => m.addFriend(${JSON.stringify(ca)}, ${JSON.stringify(secret)}))`);
  const hostFid = await g(`ctx.friends.me`), herFid = await B.game(`ctx.friends.me`);
  t.check("the two are friends (each on the other's list)", (await g(`ctx.friends.list.some(f => f.f === ${JSON.stringify(herFid)})`)) && (await B.game(`ctx.friends.list.some(f => f.f === ${JSON.stringify(hostFid)})`)));
  for (const P of [Hp, B]) {
    await P.game(`(ctx.town.load("midwood"), true)`);
    if (!await P.until(`ctx.town.loaded("midwood")`, `${P.label || "host"}: Midwood loads`, 180000)) return;
    await P.game(`ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 })`);
    if (!await P.until(`ctx.town.active && ctx.town.id === "midwood"`, `${P.label || "host"}: in Midwood`, 60000)) return;
    await P.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await P.until(`ctx.state === "footRun"`, `${P.label || "host"}: on foot`, 30000);
    await P.game(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);
  }
  const spot = await g(`(() => { const sp = ctx.civic.spot("court") || ctx.town.spot("bench"); return { x: sp.x + (sp.nx || 0) * 3, z: sp.z + (sp.nz || 0) * 3 }; })()`);
  await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${spot.x}, 0.05, ${spot.z}); F.phase = "walk"; })()`);
  await B.game(`(() => { const F = ctx.foot.debug.F; F.pos.set(${spot.x + 2}, 0.05, ${spot.z}); F.phase = "walk"; })()`);
  const coinsH = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), coinsB = await B.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);

  // 1. the host: a Don, names her family (picked)
  t.check("the host joins the family", !!await g(`${D}.hire("mafia")`));
  await g(`(${D}.S().roles.mafia.rank = 5, true)`);
  await g(`(() => { const F = ${FN}.F(); F.don = "me"; F.name = 1; return true; })()`);
  if (!await Hp.until(`${FN}.peers().some(p => p.fid === ${JSON.stringify(herFid)} && p.friend)`, "the Don's game sees her friend in the group (her fid)", 60000)) return;
  // (the ✋ itself, not who it would be for: her row is made in the next frame, and it says nothing in between)
  if (!await Hp.until(`!!${FN}.inviteTarget() && !!${FN}.INVITE_SPOT.label()`, "✋ 🤝 MAKE … FAMILY (a friend, 2 m away)", 30000)) { t.check("diag", false, JSON.stringify(await g(`({ p: ${FN}.peers(), place: ${FN}.place() })`))); return; }
  t.check(`the ✋ names her (${await g(`${FN}.INVITE_SPOT.label()`)})`, /MAKE .* FAMILY/.test(await g(`${FN}.INVITE_SPOT.label()`) || ""));
  // 2. the ask → her ✋ JOIN → yes
  t.check("the Don asks", (await g(`${FN}.invite(${FN}.inviteTarget())`)) === true);
  if (!await B.until(`!!${FN}.FN.inv`, "the friend's game hears the ask", 30000)) return;
  t.check(`her ✋ names the family (${await B.game(`${FN}.JOIN_SPOT.label()`)})`, /JOIN THE HERRING SYNDICATE/.test(await B.game(`${FN}.JOIN_SPOT.label()`) || ""));
  const SHOTS = process.argv.includes("--shots"), path = require("path");
  const shotBoth = async (P, page, name, before) => { if (!SHOTS) return; for (const [w, h] of [[844, 390], [390, 844]]) { await page.setViewportSize({ width: w, height: h }); if (before) await P.game(before); await P.frames(12); await page.screenshot({ path: path.join(__dirname, "..", "..", "smoke-shots", `3d-careersfamnet-${name}-${w}x${h}.png`) }); } await page.setViewportSize({ width: 844, height: 390 }); await P.frames(4); };
  await shotBoth(B, B.page, "join");
  t.check("she says yes", (await B.game(`${FN}.join()`)) === true);
  if (!await Hp.until(`${FN}.F().members.includes(${JSON.stringify(herFid)})`, "the Don's save keeps her", 30000)) return;
  t.check("…and hers keeps the Don", (await B.game(`${FN}.F().don`)) === hostFid);
  // 3. she leaves; becomes a Don of her own; turf needs both
  await B.game(`(() => { const f = ${FN}.F(); f.don = ""; ${D}.hire("mafia"); ${D}.S().roles.mafia.rank = 5; f.don = "me"; f.name = 6; return true; })()`);
  t.check("she left (free) and named her own family", (await B.game(`${FN}.F().don`)) === "me");
  for (const P of [Hp, B]) await P.game(`(() => { const f = ${FN}.F(); f.turf = false; f.turfNext = true; f.turfAt = Date.now() + 600000; return true; })()`);
  t.check("turf picked but not in force yet (10 minutes): no ✋ SIT-DOWN", (await g(`!${FN}.rivalTarget()`)) === true);
  await g(`(() => { const f = ${FN}.F(); f.turfAt = Date.now() - 1000; return true; })()`);
  await Hp.frames(10); await new Promise(r => setTimeout(r, 2500));
  t.check("only the host's turf in force: still no ✋ (BOTH Dons)", (await g(`!${FN}.rivalTarget()`)) === true);
  await B.game(`(() => { const f = ${FN}.F(); f.turfAt = Date.now() - 1000; return true; })()`);
  if (!await Hp.until(`!!${FN}.rivalTarget()`, "both Dons' turf on: ✋ 🍽️ SIT-DOWN WITH …", 30000)) return;
  await shotBoth(Hp, t.page, "sitdown");
  // 4. the sit-down
  const sp0 = await g(`${D}.S().roles.mafia.sp | 0`), spB0 = await B.game(`${D}.S().roles.mafia.sp | 0`);
  await g(`(${FN}.FN.force.picks = [1, 1, 0], ${FN}.FN.force.block = "kh", true)`);
  await B.game(`(${FN}.FN.force.picks = [1, 0, 0], true)`);
  t.check("the host calls a sit-down", (await g(`${FN}.callSitDown(${FN}.rivalTarget())`)) === true);
  if (!await B.until(`!!(${FN}.FN.sd && ${FN}.FN.sd.asked)`, "the other Don's ✋ 🍽️ SIT DOWN", 30000)) return;
  t.check("she sits", (await B.game(`${FN}.sitDown()`)) === true);
  if (!await Hp.until(`${FN}.FN.stats.sitdowns === 1`, "the host's sit-down settles", 30000)) return;
  if (!await B.until(`${FN}.FN.stats.sitdowns === 1`, "hers settles", 30000)) return;
  t.check("the same result on both: the host won, she lost", (await g(`${FN}.FN.stats.won`)) === 1 && (await B.game(`${FN}.FN.stats.lost`)) === 1);
  t.check("the winner: +1 standing (family service points)", (await g(`${D}.S().roles.mafia.sp | 0`)) === sp0 + 1);
  t.check("the loser: no standing lost, the block in the winner's colour on HER map", (await B.game(`${D}.S().roles.mafia.sp | 0`)) === spB0 && (await B.game(`${FN}.F().rival.kh`)) === hostFid);
  t.check("no coins moved — both wallets as they were", (await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`)) === coinsH && (await B.L(`import("./js/core/save.js").then(m => m.wallet.coins)`)) === coinsB);
  t.check("the same Dons again the same real day: \"We JUST ate.\"", (await g(`!${FN}.rivalTarget()`)) === true);
  await shotBoth(B, B.page, "phone", `(ctx.phone.isOpen && ctx.phone.closePhone(), ctx.phone.openPhone("messages", { pin: "careers-blocks" }), true)`);
}
