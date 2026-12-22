// ✈️ FRIENDS ACROSS THE OCEAN (features/abroad's gate; the owner: "a friend shouldn't be able to teleport into different
// countries"). Two real phone pages against the LOCAL relay (never production), already friends (who can join me: always):
//   • both in America → B's JOIN works as today (a party, beside A)
//   • A in Israel → A's presence reads "✈️ in Israel"; B's JOIN is refused ("overseas — fly there", JFK pinned), no party
//   • both in Israel → JOIN works again (they're on the same side)
//   • a party's room name + the EVERYONE room carry the region (client-chosen names: no relay change)
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 35000 + (process.pid % 20000);
const Q = `&abroad=1&enable=all&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const VP = { width: 390, height: 844 };

module.exports = {
  name: "abroadmp",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: VP,
  query: Q,
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(12 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("abroadmp threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`;
async function walk(P) {
  await P.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await P.until(`ctx.state === "playing" || ctx.state === "footRun"`, `${P.label}: a run`, 120000)) return false;
  await P.game(HOLD);
  if (await P.game(`ctx.state === "playing"`)) await P.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
  return P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, `${P.label}: on foot`, 60000);
}
const region = (P, id) => P.game(`(window.__abroad.debug.setRegion(${JSON.stringify(id)}), true)`);
const leave = async P => { await P.game(`(ctx.party.active && ctx.group && ctx.group.leave ? ctx.group.leave() : ctx.party.active && ctx.party.leave(false), true)`); await P.until(`!ctx.party.active`, `${P.label}: out of the group`, 30000); };

async function body(t, pages) {
  const A = hostPage(t);
  if (!await A.until(`window.__lulu3d && __lulu3d.state === "title"`, "A boots", 120000)) return;
  if (!await walk(A)) return;
  const B = await guestPage(t, "B", { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, Q, VP);
  pages.push(B);
  if (!await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000)) return;
  if (!await walk(B)) return;
  // already friends
  const card = P => P.L(`import("./js/features/friends/handshake.js").then(m => m.myCard())`);
  const ca = await card(A), cb = await card(B);
  const secret = await A.L(`import("./js/features/friends/crypto.js").then(m => m.b64(crypto.getRandomValues(new Uint8Array(32))))`);
  await A.L(`import("./js/features/friends/store.js").then(m => m.addFriend(${JSON.stringify(cb)}, ${JSON.stringify(secret)}))`);
  await B.L(`import("./js/features/friends/store.js").then(m => m.addFriend(${JSON.stringify(ca)}, ${JSON.stringify(secret)}))`);
  t.check("A and B are friends", (await A.game(`ctx.friends.list.length`)) === 1 && (await B.game(`ctx.friends.list.length`)) === 1);
  await A.until(`ctx.friends.debug().bell.open`, "A: doorbell open", 60000);
  await B.until(`ctx.friends.debug().bell.open`, "B: doorbell open", 60000);
  await A.game(`(ctx.friends.join = "always", true)`); await B.game(`(ctx.friends.join = "always", true)`);
  const fidA = await B.game(`ctx.friends.list[0].f`);
  const check = P => P.game(`(ctx.friends.check(), true)`);

  // ── A in Israel: presence + a refused JOIN ──
  await region(A, "il");
  await check(A); await check(B);
  await B.frames(60);
  const where = await B.L(`import("./js/features/friends/bell.js").then(m => { const v = m.seen.get(${JSON.stringify(fidA)}); return v ? { w: v.w, rg: v.rg } : null; })`);
  t.check(`A abroad: B sees "✈️ in Israel" (${where && where.w})`, !!where && /✈️ in Israel/.test(where.w) && where.rg === "il", JSON.stringify(where));
  const no = await B.game(`ctx.friends.joinFriend(${JSON.stringify(fidA)})`);
  t.check(`B (America) → JOIN A (Israel) is refused: "${no}"`, typeof no === "string" && /overseas|fly/i.test(no), String(no));
  await B.frames(30);
  t.check("…no party, B still at home on foot", !(await B.game(`ctx.party.active`)) && !(await A.game(`ctx.party.active`)) && await B.game(`ctx.state === "footRun"`));
  // the other way: A in Israel asks to join B in America
  const no2 = await A.game(`ctx.friends.joinFriend(ctx.friends.list[0].f)`);
  t.check(`A (Israel) → JOIN B (America) is refused: "${no2}"`, typeof no2 === "string" && /America|ocean|fly/i.test(no2), String(no2));
  t.check("the EVERYONE room is per region: A ILlobby / B lobby", await A.L(`import("./js/features/multiplayer/net.js").then(m => m.MP.room !== "lobby" || /^ILlobby/.test(m.roomPath()))`) && await B.L(`import("./js/features/multiplayer/net.js").then(m => m.MP.room !== "lobby" || /^lobby/.test(m.roomPath()))`));

  // ── both in Israel: JOIN works ──
  await region(B, "il");
  await check(A); await check(B); await B.frames(60);
  const ok = await B.game(`ctx.friends.joinFriend(${JSON.stringify(fidA)})`);
  const joined = await B.until(`ctx.party.active && ctx.party.connected && ctx.party.players.length === 2`, "both in Israel: B joins A", 120000);
  t.check("both in Israel → JOIN works (same side of the ocean)", joined, String(ok));
  if (joined) {
    t.check("…the party's room carries the region", await B.L(`import("./js/features/party/net.js").then(m => !m.N || !m.N.room || /IL$/.test(m.N.room))`));
    // crossing the ocean leaves the group
    await region(B, "us");
    t.check("B flies home → out of the group (a party never spans the ocean)", await B.until(`!ctx.party.active`, "B: left on the way home", 30000));
    await leave(A);
  }
  // ── both in America: JOIN as today ──
  await region(A, "us"); await region(B, "us");
  await check(A); await check(B); await B.frames(60);
  await B.game(`ctx.friends.joinFriend(${JSON.stringify(fidA)})`);
  t.check("both in America → JOIN works as today", await B.until(`ctx.party.active && ctx.party.connected && ctx.party.players.length === 2`, "both home: B joins A", 120000));
}
