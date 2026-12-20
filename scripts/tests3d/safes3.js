// 🔐 Safes, stage 3 — THE SAME SAFE FOR EVERYONE (golden rule 11; features/homes/safes-shared.js). Two strangers online in
// Lakewood on the LOCAL relay (claims + room notes on):
//   CLAIM    one cracker at a time: A has the dial → B gets "someone's already at it"; A lets go → B can
//   OPEN     A cracks it → a room note: B walking into that house finds it open and EMPTY ("someone beat you to it")
//   REPAIR   the same 🔑 locksmith record (ctx.repairs) on both screens — the visible way back to normal
//   SHUT     the note runs out with B inside: the family finds it open and shuts it (a line + the door swings shut)
//   POT      friends in one house: one safe, one pot — split, never multiplied (forced crew, the pot's arithmetic)
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 29) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=safes,multiplayer,town,foot,homes,law,interiors,repairs,phone&mpurl=${encodeURIComponent(url)}`;
const X = `ctx.homes.debug.safes`, SHD = `ctx.homes.debug.safes.shared`;

module.exports = {
  name: "safes3",
  viewport: { width: 844, height: 390 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    Object.assign(process.env, { WORLD_CLAIMS: "1", WORLD_MEMORY: "1" });
    relay = await startRelay(PORT);
    setWallCap(7 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("safes3 threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
async function toLakewood(P) {
  await P.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await P.until(`__lulu3d.state === "playing"`, `${P.label}: cruise starts`);
  await P.game(`(${X}.SF.force.kind = "keypad", true)`);      // (the little keypad safe — the other kinds: safes4)
  await P.game(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.town.load("lakewood"), true)`);
  await P.until(`__lulu3d.ctx.town.loaded("lakewood")`, `${P.label}: Lakewood loads`, 120000);
  await P.game(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
  await P.until(`__lulu3d.ctx.town.active`, `${P.label}: in Lakewood`, 8000);
  await P.game(HOLD);
  await P.game(`ctx.foot.start("droveOff", { noIntro: true })`);
  await P.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, `${P.label}: on foot`, 20000);
  await P.game(`(ctx.homes.debug.stopCrowd(), true)`);
}
const enter = async (P, key) => {
  const h = await P.game(`ctx.homes.household(${JSON.stringify(key)})`);
  await P.game(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
  await P.frames(4);
  await P.game(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "window")`);
  return P.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, `${P.label}: inside`, 60000);
};

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  A.label = "A";
  await toLakewood(A);
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }, Q(URL), { width: 640, height: 360 });
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await toLakewood(B);
  for (const P of [A, B]) if (!await P.until(`!!(ctx.mp.connected && ctx.worldClock && ctx.worldClock.flags && ctx.worldClock.flags.claims === 1 && ctx.worldClock.flags.memory === 1)`, `${P.label}: claims + room notes on`, 90000)) return;
  const key = await g(`(() => { const B = ctx.homes.debug.byId; const h = ctx.homes.homes().find(x => x.status === null && ${X}.safeOf(B(x.key))); return h && h.key; })()`);
  if (!key) { t.check("a house with a safe", false); return; }
  const K = JSON.stringify(key);
  t.check("both screens agree which house has a safe", await B.game(`!!${X}.safeOf(ctx.homes.debug.byId(${K}))`));

  // (both at that house's door: the shared world is by PLACE — the relay rooms the two of them together there)
  const hh = await g(`ctx.homes.household(${K})`);
  for (const P of [A, B]) await P.game(`(() => { const f = ctx.foot.pos; f.set(${hh.ap.x} + ${Math.random() * 2}, 0.05, ${hh.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
  await A.frames(90); await B.frames(90);
  // ── CLAIM (A then B straight after — sharedhwy's way: the relay referees) ──
  const ca = await g(`${SHD}.claim(${K}).then(ok => ({ ok, held: ${SHD}.SH.held }))`);
  const cb = await B.game(`${SHD}.claim(${K}).then(ok => ({ ok, claims: [...ctx.mp.claims().entries()] }))`);
  t.check("CLAIM: A takes the dial (a real claim)", ca.ok && !!ca.held, JSON.stringify(ca));
  const aNow = await g(`[...ctx.mp.claims().entries()]`);
  t.check("…B at the same safe straight after: someone's already at it", cb.ok === false, JSON.stringify({ cb, aNow }));
  await g(`(${SHD}.drop(), true)`);
  let bOk = false;
  for (let k = 0; k < 10 && !bOk; k++) { await B.frames(10); bOk = await B.game(`${SHD}.claim(${K})`); }
  t.check("…A lets go → B can", bOk === true);
  await B.game(`(${SHD}.drop(), true)`);

  // ── OPEN: A cracks it (the room note) ──
  await g(`(${SHD}.shareOpen(ctx.homes.debug.byId(${K})), true)`);
  const seenOpen = await B.until(`!!${SHD}.openByOther(ctx.homes.debug.byId(${K}))`, "B: the note arrives", 20000);
  t.check("OPEN: A cracked it → B's screen knows it's open (the room's note)", seenOpen);
  const rep = await B.game(`(ctx.repairs.list() || []).find(r => r.key === "sf:" + ${K})`);
  const repA = await g(`(ctx.repairs.list() || []).find(r => r.key === "sf:" + ${K})`);
  t.check("REPAIR: the same 🔑 locksmith record on both screens", !!rep && !!repA && rep.kind === "locksmith" && Math.abs(rep.until - repA.until) < 2000, JSON.stringify({ rep, repA }));
  // B walks in (she found the safe before): open and EMPTY
  await B.game(`(() => { const r = ${X}.S.h[${K}] || (${X}.S.h[${K}] = { n: "x", t: "lakewood", c: {}, at: Date.now() }); r.seen = 1; return true; })()`);
  if (await enter(B, key)) {
    const st = await B.game(`(() => { const s = ctx.homes.debug.VISIT.cur.V.safe; return s && { other: !!s.other, open: !!s.open, label: ctx.homes.debug.VISIT.cur.rt.hots.find(h => h.id === "safe_peek").label() }; })()`);
    t.check("…B walks in: the safe is open and EMPTY (someone beat her to it)", st && st.other && st.open && /beat you/.test(st.label), JSON.stringify(st));
    // ── SHUT: the note runs out with B inside → the family shuts it ──
    await B.game(`(() => { ${SHD}.SH.onShut(${K}, "Who left the SAFE open?!"); return true; })()`);
    await B.frames(30);
    const after = await B.game(`(() => { const s = ctx.homes.debug.VISIT.cur.V.safe; return { open: !!s.open, door: s.door ? +s.door.rotation.y.toFixed(2) : null }; })()`);
    t.check("SHUT: the note runs out with her inside → the family shuts it (never a silent reset)", !after.open, JSON.stringify(after));
  }

  // ── POT (forced crew: the arithmetic) ──
  const pot = await g(`(() => { ${SHD}.SH.force.crew = ["u2"]; const mine = ${SHD}.pot(${K}, 250); ${SHD}.SH.force.crew = null; return mine; })()`);
  t.check("POT: two in the house → she keeps 125 of 250 (one pot, split, never multiplied)", pot === 125, String(pot));
}
