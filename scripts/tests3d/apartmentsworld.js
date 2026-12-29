// 🏢🌍 THE PARKWAY ARMS × THE WORLD-WIDE REGISTRY (features/apartments/gift.js, realestate/server.js; a LOCAL relay, never production):
//   • two players reach for the same apartment in the same moment: exactly one gets it, the other the next free one, and nobody notices
//   • given with no connection: hers at once; somebody else has it on the relay: she's behind another door with her things, no refund, no card
//   • 15 days away: the town took it → another free one, furnished as it was; still one, still one coin
//   • somebody else's apartment: a name on the door, not for sale
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 28000 + ((process.pid + 7717) % 20000), RELAY = `http://127.0.0.1:${PORT}`;
const Q = `&enable=town,foot,apartments,realestate,decor,gallery,pins,homes&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const SAVE = n => ({ totalCoins: 60000, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
module.exports = {
  name: "apartmentsworld",
  viewport: { width: 844, height: 390 },
  query: Q, save2d: SAVE("Kugel Kid"),
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(10 * 60000); const guests = [];
    try { await body(t, guests); } catch (e) { t.check("apartmentsworld threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const g of guests) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } } relay.kill(); }
  },
};
async function body(t, guests) {
  const J = JSON.stringify, A = hostPage(t), B = await guestPage(t, "B", SAVE("Latke Legend"), Q); guests.push(B);
  if (!await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000)) return;
  for (const P of [A, B]) {
    await P.game(`(L3.setState("playing"), ctx.town.load("midwood"), true)`); if (!await P.until(`ctx.town.loaded("midwood")`, `${P.label}: Midwood loads`, 120000)) return;
    await P.game(`ctx.town.enter({ town: "midwood", speed: 0, quiet: true })`); if (!await P.until(`ctx.town.active && ctx.realestate.homes().length > 100`, `${P.label}: in Midwood`, 60000)) return;
    await P.game(`(ctx.foot.start("parked", { noIntro: true }), true)`); await P.until(`ctx.state === "footRun"`, `${P.label}: on foot`, 20000);
    if (!await P.until(`ctx.realestate.debug.SV.on`, `${P.label}: the registry is up`, 30000)) return;
  }
  const rows = async () => A.L(`fetch(${J(RELAY + "/homes/list?town=midwood")}).then(r => r.json()).then(j => j.list.map(x => x.h))`);
  const poll = P => P.game(`ctx.realestate.debug.SVR.poll("midwood").then(() => true)`);
  // the same one, the same moment
  for (const P of [A, B]) await P.game(`(ctx.apartments.debug.GF.GIFT.order = ["midwood:9014:3", "midwood:9014:4", "midwood:9014:5"], true)`);
  const [a, b] = await Promise.all([A, B].map(P => P.game(`(async () => { const c = L3.wallet.coins, r = await ctx.apartments.give(); return Object.assign({ cost: c - L3.wallet.coins, reg: ctx.realestate.registry.get(r.id).reg }, r); })()`)));
  t.check("two players, one apartment, the same moment: both have one, not the same one, a coin each", a.ok && b.ok && a.id !== b.id && [a.id, b.id].includes("midwood:9014:3") && a.cost === 1 && b.cost === 1 && a.reg && b.reg, J([a, b]));
  const r1 = await rows(); t.check("…and the relay has both, nothing else", r1.length === 2 && r1.includes(a.id) && r1.includes(b.id), J(r1));
  await poll(B); const seen = await B.game(`(() => { const o = ctx.realestate.ownerOf(${J(a.id)}); return { o: o && o.name, l: ctx.apartments.debug.HOST.label(ctx.apartments.parse(${J(a.id)})), listed: ctx.realestate.debug.isListed(${J(a.id)}) }; })()`);
  const lb = await Promise.all([A, B].map(P => P.game(`ctx.player.label()`)));
  t.check("whoever came second keeps her own name", /^Kugel Kid #/.test(lb[0]) && /^Latke Legend #/.test(lb[1]), J(lb));
  t.check("somebody's apartment: the name on the door, not for sale", /Kugel Kid #\d+/.test(seen.o || "") && seen.l.includes(seen.o) && !seen.listed, J(seen));
  // no connection, and somebody else has it already
  await B.game(`(ctx.realestate.sell(${J(b.id)}), true)`); await B.until(`!ctx.realestate.debug.SV.q.length`, "B gave it back, the relay knows", 40000);
  await A.game(`ctx.realestate.debug.SVR.claim("midwood:9012:2").then(() => true)`);          // (A takes 12B on the relay)
  const off = await B.game(`(async () => { const R = ctx.realestate.debug; R.SV.on = false; R.SV.list.clear(); ctx.apartments.debug.GF.GIFT.order = ["midwood:9012:2", "midwood:9012:3"]; const r = await ctx.apartments.give(); R.S.decor[r.id] = { sofa: "pink" }; return Object.assign({ reg: ctx.realestate.registry.get(r.id).reg, coins: L3.wallet.coins }, r); })()`);
  t.check("no connection: one that's free as far as she knows is hers at once", off.ok && off.id === "midwood:9012:2" && !off.reg, J(off));
  await B.game(`(ctx.realestate.debug.SV.on = true, ctx.realestate.debug.SVR.hello().then(() => true))`);
  if (!await B.until(`ctx.apartments.given && ctx.apartments.given !== "midwood:9012:2"`, "the relay answers: another door", 60000)) return;
  const now = await B.game(`({ id: ctx.apartments.given, decor: ctx.realestate.debug.S.decor[ctx.apartments.given], coins: L3.wallet.coins, reg: ctx.realestate.registry.get(ctx.apartments.given).reg, n: ctx.realestate.owned().length, renum: ctx.apartments.debug.GF.S.renum })`);
  t.check("…with her things, no coins moved, one apartment, and the super has something to say", now.id === "midwood:9012:3" && now.decor && now.decor.sofa === "pink" && now.coins === off.coins && now.reg && now.n === 1 && now.renum === "12C", J(now));
  // fifteen days away
  await A.L(`fetch(${J(RELAY + "/homes/_clock")}, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ offset: 15 * 86400000 }) }).then(r => r.json())`);
  await poll(A); await B.frames(10); await B.game(`(ctx.apartments.debug.GF.GIFT.order = ["midwood:9012:3", "midwood:9015:1"], ctx.realestate.debug.SVR.hello().then(() => true))`);
  if (!await B.until(`ctx.apartments.given === "midwood:9015:1"`, "after 15 days: another free one", 60000)) return;
  await B.until(`!ctx.realestate.debug.SV.q.length`, "the relay heard", 40000);
  const back = await B.game(`({ decor: ctx.realestate.debug.S.decor["midwood:9015:1"], coins: L3.wallet.coins, gifts: ctx.realestate.owned().filter(h => h.gift).length, seized: !!ctx.realestate.registry.get("midwood:9015:1").seized })`), r2 = await rows();
  t.check("…furnished as it was, one of them, no coins moved", back.decor && back.decor.sofa === "pink" && back.coins === off.coins && back.gifts === 1 && !back.seized && r2.includes("midwood:9015:1"), J([back, r2]));
}
