// 👯 JOINING A FRIEND, WHATEVER EACH OF THEM IS DOING (ci/friendsfix; the owner, 2026-11-29: "having to be on a car to join a
// friend, from both sides" + "if a friend goes to lobby and comes back … still in a party with no one … isn't seeable again
// until leaving the party"). Two real pages against the LOCAL relay (never production), phone-sized, ▶ PLAY = at home on foot:
//   • A hosts from ON FOOT (stays on foot, her run goes on); B joins from ON FOOT → B lands on foot beside A, never put
//     in a car on the way, no "get in a car first"
//   • A is INSIDE a room (Ima's house — private): B joins → B lands on foot at that house's door (A isn't "busy")
//   • B is inside a room when she joins → she isn't thrown to a lobby: out of the room and off to A
//   • THE GHOST PARTY: B goes to the title and comes back (▶ PLAY) → no party of one on either screen: either both are
//     together again and see each other, or the party is cleanly gone on B and A is alone (no ghost)
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 31000 + (process.pid % 20000);
const Q = `&enable=all&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const VP = { width: 412, height: 915 };

module.exports = {
  name: "friendsjoin",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: VP,
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(12 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("friendsjoin threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

// (the states a page goes through, recorded every frame)
const REC = `(() => { if (window.__st) return true; window.__st = []; const L3 = window.__lulu3d; let last = ""; const tick = () => { const s = L3.state + (L3.ctx.foot && L3.ctx.foot.active ? "/foot" : ""); if (s !== last) { window.__st.push(s); last = s; } requestAnimationFrame(tick); }; tick(); return true; })()`;
const POS = `(() => { const F = ctx.foot && ctx.foot.active ? ctx.foot.pos : null; const p = F || ctx.car.pos; return { st: ctx.state, foot: !!(ctx.foot && ctx.foot.active), x: p.x, z: p.z, town: ctx.town && ctx.town.active ? ctx.town.id : "" }; })()`;
const PARTY = `({ active: !!ctx.party.active, want: !!(ctx.party.debug ? ctx.party.debug.N.want : ctx.party.active), conn: !!ctx.party.connected, n: ctx.party.active ? ctx.party.players.length : 0, code: ctx.party.code || "", roam: !!(ctx.party.activity && ctx.party.activity.k === "roam") })`;

async function play(P) {
  await P.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
  await P.game(`(() => { const b = [...document.querySelectorAll("#screenCard button")].find(b => /PLAY/.test(b.textContent)); if (b) b.click(); return !!b; })()`);
  return P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "▶ PLAY: at home on foot", 120000);
}

async function body(t, pages) {
  const A = hostPage(t);
  if (!await play(A)) return;
  await A.game(REC);
  await A.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
  let B;
  if (!process.env.FJ_ROOM) {
  // ── A hosts from on foot ──
  await A.game(`(ctx.party.hostRoam(), true)`);
  if (!await A.until(`ctx.party.connected && ctx.party.code && ctx.party.activity && ctx.party.activity.k === "roam"`, "A: hosting (Play with a friend)", 120000)) return;
  await A.frames(30);
  const aSt = await A.game(`window.__st.join(" › ")`);
  t.check("A hosts from ON FOOT and stays on foot (her run goes on, no lobby, no car)", await A.game(`ctx.state === "footRun" && ctx.foot.active`) && !/partyLobby|title/.test(aSt), aSt);
  const code = await A.game(`ctx.party.code`), aUid = await A.game(`ctx.party.uid`);
  // ── B: ▶ PLAY, on foot, joins with the code ──
  B = await guestPage(t, "B", { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, Q, VP);
  pages.push(B);
  if (!await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000)) return;
  if (!await play(B)) return;
  await B.game(REC);
  await B.game(`(window.__st.length = 0, ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
  await B.game(`ctx.party.join(${JSON.stringify(code)}, { with: ${JSON.stringify(aUid)} })`);
  const inB = await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && !ctx.party.joining && ctx.party.players.length === 2`, "B: in A's group", 120000);
  if (!inB) return;
  await B.until(`ctx.state === "footRun" && ctx.foot.active && ctx.foot.phase === "walk"`, "B: walking", 60000);
  await B.frames(90);
  const bSt = await B.game(`window.__st.join(" › ")`);
  const pa = await A.game(POS), pb = await B.game(POS);
  const d = Math.hypot(pa.x - pb.x, pa.z - pb.z);
  console.log("   join on foot:", JSON.stringify({ pa, pb, d: +d.toFixed(1), bSt }));
  t.check(`B joins from ON FOOT → on foot beside A (${d.toFixed(1)} m)`, pb.foot && pb.st === "footRun" && d < 8, JSON.stringify({ pa, pb }));
  t.check("…never thrown to a lobby / the title on the way", !/partyLobby|title/.test(bSt), bSt);
  // ── THE GHOST PARTY: B goes to the title and back ──
  await B.game(`(window.__st.length = 0, true)`);
  await B.game(`(ctx.phone && ctx.phone.isOpen && ctx.phone.closePhone(), L3.setState("title"), true)`);
  await B.frames(30);
  const atTitle = { a: await A.game(PARTY), b: await B.game(PARTY) };
  console.log("   B at the title:", JSON.stringify(atTitle));
  if (!await play(B)) return;
  await B.frames(240); await A.frames(60);
  const back = { a: await A.game(PARTY), b: await B.game(PARTY) };
  console.log("   B back from the title:", JSON.stringify(back));
  // (no party of one left behind on A: it dissolves by itself — then both are in the everyone world again)
  const gone = await A.until(`!ctx.party.active || ctx.party.players.length >= 2`, "A: no group of one left (it dissolves)", 60000);
  const after = { a: await A.game(PARTY), b: await B.game(PARTY), aSt: await A.game(`ctx.state`) };
  console.log("   after:", JSON.stringify(after));
  t.check("title round-trip: no group of one with a ghost on either screen", gone && !(after.a.active && after.a.n === 1) && !(after.b.active && after.b.n === 1), JSON.stringify(after));
  t.check("…A carried on where she was (her run, on foot, no lobby)", after.aSt === "footRun");

  } else {
    B = await guestPage(t, "B", { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, Q, VP);
    pages.push(B);
    if (!await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000)) return;
    if (!await play(B)) return;
    await B.game(REC);
  }
  // ── A inside a room (Ima's house — private) hosts; B joins from on foot → at that house's door, on foot ──
  await A.game(`(ctx.party.active && ctx.group.leave(), true)`); await B.game(`(ctx.party.active && ctx.group.leave(), true)`);
  await A.frames(10);
  await A.game(`(ctx.onegame.home(), true)`);
  await A.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "A: at home", 60000);
  await A.frames(20);
  const door = await A.game(`(() => { const p = ctx.foot.pos; return { x: p.x, z: p.z }; })()`);
  await A.game(`ctx.decor.enter()`);
  if (!await A.until(`ctx.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, "A: inside Ima's house", 60000)) return;
  await A.frames(30);
  await A.game(`(window.__st.length = 0, ctx.party.hostRoam(), true)`);
  if (!await A.until(`ctx.party.connected && ctx.party.code && ctx.party.activity && ctx.party.activity.k === "roam"`, "A: hosting from inside a room", 60000)) return;
  await A.frames(20);
  const aSt2 = await A.game(`window.__st.join(" › ")`);
  t.check("A hosts from INSIDE a room: she stays in it (no lobby)", await A.game(`ctx.state === "interior"`) && !/partyLobby|title/.test(aSt2), aSt2);
  const code2 = await A.game(`ctx.party.code`), aUid2 = await A.game(`ctx.party.uid`);
  // B inside a room too (the pizza shop) when she joins
  await B.game(`(ctx.onegame.home(), true)`);
  await B.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "B: at home", 60000);
  await B.game(`ctx.shops.enterShop("pizza")`);
  if (!await B.until(`ctx.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, "B: inside the pizza shop", 60000)) return;
  await B.frames(30);
  await B.game(`(window.__st.length = 0, ctx.party.join(${JSON.stringify(code2)}, { with: ${JSON.stringify(aUid2)} }), true)`);
  const in2 = await B.until(`ctx.party.connected && ctx.party.players.length === 2 && ctx.state === "footRun" && ctx.foot.phase === "walk"`, "B: from a room into A's group, out walking", 120000);
  await B.frames(90);
  console.log("   diag B→A:", JSON.stringify(await B.game(`(() => { const p = ctx.party.peer(${JSON.stringify(aUid2)}); return { m: p && p.m, x: p && p.x, n: p && p.samples ? p.samples.length : -1, aid: p && p.aid, act: ctx.party.activity && ctx.party.activity.id, pend: !!(ctx.party._debug.P.lightPending), ff: ctx.openworld.debug && ctx.openworld.debug.findFriend ? ctx.openworld.debug.findFriend(ctx.party.activity) : "n/a", why: ctx.openworld.debug.goWhy, st: ctx.state, ph: ctx.foot.phase }; })()`)));
  console.log("   diag A:", JSON.stringify(await A.game(`({ st: ctx.state, m: ctx.party._debug.N.mode, foot: !!ctx.foot.active, fp: ctx.foot.pos ? [ctx.foot.pos.x, ctx.foot.pos.z] : null })`)));
  const bSt2 = await B.game(`window.__st.join(" › ")`), pb2 = await B.game(POS);
  const d2 = Math.hypot(pb2.x - door.x, pb2.z - door.z);
  console.log("   room → room:", JSON.stringify({ pb2, door, d2: +d2.toFixed(1), bSt2 }));
  t.check(`B joins from INSIDE a room: out of it and on foot at A's house (${d2.toFixed(1)} m from its door)`, in2 && pb2.foot && d2 < 14, JSON.stringify({ pb2, door }));
  t.check("…never thrown to a lobby / the title", !/partyLobby|title/.test(bSt2), bSt2);
}
