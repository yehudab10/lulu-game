// 🔎 THE FRIENDS HUNT (ci/friendsfix; the owner, 2026-11-29: "fix all bugs regarding friends. And making it more smoother").
// THREE real phone pages (412 × 915) against the LOCAL relay (never production), the watchdog on all three, everyone at
// home on foot (▶ PLAY) — the ways a group of friends breaks:
//   • A plays with friends from on foot; B and C join with her code → three on every screen, nobody thrown to a lobby
//   • the LEADER leaves → B and C carry on together (one of them leads now), A carries on alone, nobody stuck
//   • A joins again with the same code → three again
//   • B RELOADS her page → no group of one anywhere; A + C still together
//   • C's app goes to the BACKGROUND for 30 s and comes back → still with A
//   • the CONNECTION drops for everyone (the relay goes down ~8 s) → back together, nobody alone in a ghost group
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const W = require("../lib/qawatch.js");
let relay = null;
const PORT = 35000 + (process.pid % 20000);
const Q = `&enable=all&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const VP = { width: 412, height: 915 };

module.exports = {
  name: "friendshunt",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: VP,
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(14 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("friendshunt threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of pages) {
        const errs = g.errors.filter(s => !/page navigated on its own/.test(s) || !g.reloaded);
        t.check(`${g.label}: no page errors`, errs.length === 0, errs.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

// (the states a page goes through, recorded every frame)
const REC = `(() => { const L3 = window.__lulu3d; window.__st = []; if (window.__stOn) return true; window.__stOn = true; let last = ""; const tick = () => { const s = L3.state; if (s !== last) { window.__st.push(s); last = s; } requestAnimationFrame(tick); }; tick(); return true; })()`;
const PARTY = `({ active: !!ctx.party.active, n: ctx.party.active ? ctx.party.players.length : 0, host: !!ctx.party.isHost, roam: !!(ctx.party.activity && ctx.party.activity.k === "roam"), st: ctx.state })`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`;

async function play(P) {
  await P.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
  await P.game(`(() => { const b = [...document.querySelectorAll("#screenCard button")].find(b => /PLAY/.test(b.textContent)); if (b) b.click(); return !!b; })()`);
  return P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, `${P.label}: ▶ PLAY → at home on foot`, 120000);
}

async function body(t, pages) {
  const A = hostPage(t); A.label = "A";
  if (!await play(A)) return;
  const mk = async (label, name, skin) => {
    const P = await guestPage(t, label, { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink", skin], selectedSkin: skin, mpName: name }, Q, VP);
    pages.push(P);
    if (!await P.until(`window.__lulu3d && __lulu3d.state === "title"`, `${label} boots`, 120000)) return null;
    if (!await play(P)) return null;
    return P;
  };
  const B = await mk("B", "Latke Legend", "blue"); if (!B) return;
  const C = await mk("C", "Babka Boss", "gold"); if (!C) return;
  const all = [A, B, C];
  for (const P of all) { await P.game(HOLD); await P.game(REC); }
  const WA = { L: A.L }, WB = { L: B.L }, WC = { L: C.L }, Wof = P => (P === A ? WA : P === B ? WB : WC);
  for (const P of all) await W.install(Wof(P));
  const seg = async (label, P, kinds = ["jump", "nan", "overlay", "stuck", "nocontrol", "hidden"]) => { const r = await W.report(Wof(P)); W.log(r); W.check(t, `${P.label}: ${label}`, r, kinds); await W.reset(Wof(P)); };
  const sts = async P => P.game(`window.__st.join(" › ")`);
  const clearSt = async () => { for (const P of all) await P.game(`(window.__st.length = 0, true)`); };

  // ── three friends ──
  await A.game(`(ctx.party.hostRoam(), true)`);
  if (!await A.until(`ctx.party.connected && ctx.party.code && ctx.party.activity && ctx.party.activity.k === "roam"`, "A: playing with friends", 120000)) return;
  const code = await A.game(`ctx.party.code`), aUid = await A.game(`ctx.party.uid`);
  for (const P of [B, C]) await P.game(`ctx.party.join(${JSON.stringify(code)}, { with: ${JSON.stringify(aUid)} })`);
  let three = true;
  for (const P of all) three = (await P.until(`ctx.party.connected && ctx.party.players.length === 3 && !ctx.party.joining`, `${P.label}: three of us`, 120000)) && three;
  t.check("three friends: everyone sees all three", three, JSON.stringify(await Promise.all(all.map(P => P.game(PARTY)))));
  for (const P of all) { const s = await sts(P); t.check(`${P.label}: never thrown to a lobby / the title on the way`, !/partyLobby|title/.test(s), s); }
  for (const P of all) await seg("joining", P);

  // ── the leader leaves ──
  await clearSt();
  await A.game(`(ctx.group.leave(), true)`);
  const left = await A.until(`!ctx.party.active`, "A: out of the group", 30000);
  let two = true;
  for (const P of [B, C]) two = (await P.until(`ctx.party.active && ctx.party.connected && ctx.party.players.length === 2`, `${P.label}: carries on with the other`, 90000)) && two;
  let lead = false;
  for (let i = 0; i < 60 && !lead; i++) { lead = (await B.game(`ctx.party.isHost`)) !== (await C.game(`ctx.party.isHost`)); if (!lead) await B.frames(15); }
  t.check("the LEADER leaves: the other two carry on together, one of them leads", left && two && lead, JSON.stringify({ b: await B.game(PARTY), c: await C.game(PARTY) }));
  for (const P of all) { const s = await sts(P), st = await P.game(`ctx.state`); t.check(`${P.label}: carries on where she was (${st})`, /footRun|playing|interior/.test(st) && !/partyLobby|title/.test(s), s); }
  for (const P of all) await seg("the leader left", P);

  // ── A joins again with the same code ──
  const bUid = await B.game(`ctx.party.uid`);
  await A.game(`ctx.party.join(${JSON.stringify(code)}, { with: ${JSON.stringify(bUid)} })`);
  let again = true;
  for (const P of all) again = (await P.until(`ctx.party.connected && ctx.party.players.length === 3 && !ctx.party.joining`, `${P.label}: three again`, 120000)) && again;
  t.check("A joins again with the same code → three again", again, JSON.stringify(await Promise.all(all.map(P => P.game(PARTY)))));

  // ── B (leading now) reloads: a reload mid-group rejoins as the same player → back out in the world with her friends ──
  // (B leads first — whoever leads steps out and back in, so the leader is the one who reloads)
  for (let k = 0; k < 2 && !(await B.game(`ctx.party.isHost`)); k++) {
    const L = (await C.game(`ctx.party.isHost`)) ? C : A;
    await L.game(`(ctx.group.leave(), true)`);
    await L.until(`!ctx.party.active`, `${L.label}: steps out`, 30000);
    await B.until(`ctx.party.isHost`, "B: leads now", 60000);
    await L.game(`ctx.party.join(${JSON.stringify(code)}, { with: ${JSON.stringify(bUid)} })`);
    for (const P of all) await P.until(`ctx.party.connected && ctx.party.players.length === 3 && !ctx.party.joining`, `${P.label}: three again`, 120000);
  }
  const leadB = await B.game(`ctx.party.isHost`);
  B.reloaded = true;
  await B.page.reload();
  await B.until(`!!(window.__lulu3d && __lulu3d.ctx && __lulu3d.state)`, "B: boots again after the reload", 120000);
  await B.game(REC);
  const backB = await B.until(`(ctx.state === "footRun" || ctx.state === "playing") && ctx.party.active && ctx.party.players.length === 3 && !ctx.party.joining`, "B: back in the world with A + C after her reload", 150000);
  const ac = await A.until(`ctx.party.active && ctx.party.players.length === 3`, "A: sees B again", 30000) && await C.until(`ctx.party.active && ctx.party.players.length === 3`, "C: sees B again", 30000);
  const leaders = (await A.game(`ctx.party.isHost`) ? 1 : 0) + (await B.game(`ctx.party.isHost`) ? 1 : 0) + (await C.game(`ctx.party.isHost`) ? 1 : 0);
  const r = { leadB, a: await A.game(PARTY), b: await B.game(PARTY), c: await C.game(PARTY), bSt: await sts(B), leaders };
  console.log("   after B's reload:", JSON.stringify(r));
  t.check(`B reloads${leadB ? " (she was leading)" : ""}: back out in the world with A + C, one leader, never stuck on a lobby screen`, backB && ac && leaders === 1, JSON.stringify(r));
  if (backB) { await B.game(HOLD); await W.install(WB); }

  // ── C in the background for 30 s ──
  await C.L(`(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); window.dispatchEvent(new Event("pagehide")); return true; })()`);
  await new Promise(res => setTimeout(res, 30000));
  await C.L(`(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" }); Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); window.dispatchEvent(new Event("pageshow")); return true; })()`);
  const back = await C.until(`ctx.party.active && ctx.party.connected && ctx.party.players.length >= 2`, "C: still with her friends after the background", 60000);
  const pc = { a: await A.game(PARTY), c: await C.game(PARTY), paused: await C.game(`!!ctx.paused`) };
  t.check("C back from 30 s in the background: still in the group with A", back && pc.a.active && pc.a.n >= 2, JSON.stringify(pc));
  for (const P of [A, C]) await seg("a friend in the background", P);

  // ── the connection drops for everyone (~8 s) ──
  const before = await Promise.all(all.map(P => P.game(PARTY)));
  relay.kill();
  await new Promise(res => setTimeout(res, 8000));
  relay = await startRelay(PORT);
  let rec = true;
  for (const P of all) {
    const was = before[all.indexOf(P)];
    if (!was.active) continue;
    rec = (await P.until(`ctx.party.active && ctx.party.connected && ctx.party.players.length === ${was.n}`, `${P.label}: back together after the signal drop`, 120000)) && rec;
  }
  const after = await Promise.all(all.map(P => P.game(PARTY)));
  console.log("   signal drop:", JSON.stringify({ before, after }));
  t.check("the signal drops for ~8 s: everyone back in the same group, nobody alone in a ghost group", rec && !after.some(p => p.active && p.n === 1), JSON.stringify({ before, after }));
  for (const P of all) await seg("the signal dropped", P);

  // ── A is arrested (in town, a cell in the precinct) → C joins her → C lands on foot outside the precinct ──
  await C.game(`(ctx.group.leave(), true)`);
  await C.until(`!ctx.party.active`, "C: steps out of the group", 30000);
  await A.game(`(ctx.law && ctx.law.hold && ctx.law.hold(0), true)`);
  await A.game(`ctx.law.arrest(["JAYWALKING WITH INTENT"], { skipCinematic: true })`);
  if (await A.until(`ctx.state === "lawJail"`, "A: in a cell", 60000)) {
    const held = await A.game(`ctx.civic.place && Object.assign({}, ctx.civic.place)`);
    await A.frames(30);
    const aUidNow = await A.game(`ctx.party.uid`);
    await C.game(`ctx.party.join(${JSON.stringify(code)}, { with: ${JSON.stringify(aUidNow)} })`);
    const inC = await C.until(`ctx.party.connected && !ctx.party.joining && ctx.state === "footRun" && ctx.foot.phase === "walk" && ctx.town.active`, "C: joined, out on foot in a town", 120000);
    await C.frames(60);
    const cAt = await C.game(`(() => { const sp = ctx.civic.spot("precinct"), f = ctx.foot.pos; return { town: ctx.town.id, d: sp && f ? +Math.hypot(sp.x - f.x, sp.z - f.z).toFixed(1) : -1 }; })()`);
    console.log("   join a friend in jail:", JSON.stringify({ held, cAt }));
    t.check(`joining a friend IN A CELL → on foot outside her precinct (${cAt.d} m from its door)`, inC && !!held && cAt.town === held.id && cAt.d >= 0 && cAt.d < 8, JSON.stringify({ held, cAt }));
    // …and the friend finder points C at that door (a friend held inside used to be on no pointer at all)
    const loc = await C.game(`(() => { const l = ctx.together.locate(${JSON.stringify(aUidNow)}), sp = ctx.civic.spot("precinct"); return l ? { kind: l.kind, d: sp ? +Math.hypot(l.x - sp.x, l.z - sp.z).toFixed(1) : -1 } : null; })()`);
    t.check("…the friend finder points at the precinct's door", !!loc && loc.kind === "door" && loc.d >= 0 && loc.d < 1, JSON.stringify(loc));
  }
}
