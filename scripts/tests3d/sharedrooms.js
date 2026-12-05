// 🏠 ONE ROOM FOR EVERYONE (ci/sharedrooms — the owner: "everything should be the same for everyone and friends"): two
// strangers online in the same public room (the bar) on the LOCAL relay (never production):
//   SAME ROOM   both screens say it's the same shared room (the engine's shareKey: def id + instance — together/rooms.js)
//   SAME LIFE   the room's people live on the WORLD clock: their repeating moments (rt.every) fire on the same beat with the
//               same dice → the same lines from the same people, in the same order, on both screens (0 messages)
//   SEEN        A talks to someone → on B's screen that person turns and talks too (one "rx" room event, ≤ 1 / 2 s);
//               the dialogue + coins stay A's
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 31000 + ((process.pid + 13) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,interiors,foot,together,party,atmos&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const RT = `import("./js/features/interiors/engine.js")`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: "sharedrooms",
  fast: false,          // (relay pages: a real performance.now — the world clock is built on it)
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 200, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(5 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("sharedrooms threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const ENTER = `(ctx.foot && ctx.foot.active && ctx.foot.end("test"), ctx.interiors.bar.enter({ exit: () => L3.setState("playing") }), true)`;
const INFO = `${RT}.then(m => { const rt = m.current(); return rt ? { key: rt.shareKey || null, shared: rt.shared, ready: !!rt.ready, people: rt.people.map(q => q.id) } : null; })`;
const SAID = `${RT}.then(m => m.SHARE_STATS.said.slice())`;

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`["playing", "footRun"].includes(__lulu3d.state)`, "A: her run starts", 120000)) return;
  if (!await A.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "A: online, the world clock measured", 90000)) return;
  const B = await guestPage(t, "B", { totalCoins: 50, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await B.until(`["playing", "footRun"].includes(__lulu3d.state) && ${S}.connected && ctx.mp.worldSky.on()`, "B: online", 120000)) return;

  // ── SAME ROOM ──
  await g(ENTER); await B.game(ENTER);
  for (const P of [A, B]) if (!await P.until(`__lulu3d.state === "interior"`, `${P.label}: inside the bar`, 60000)) return;
  for (const P of [A, B]) await P.until(`${RT}.then(m => !!(m.current() && m.current().ready))`, `${P.label}: the bar is built`, 60000);
  const iA = await g(INFO), iB = await B.game(INFO);
  t.check("🏠 both screens are in ONE shared room (the same shareKey), on the world clock", !!iA && !!iB && !!iA.key && iA.key === iB.key && iA.shared && iB.shared, JSON.stringify({ iA, iB }));
  t.check("…with the same people in it", JSON.stringify(iA.people) === JSON.stringify(iB.people), JSON.stringify({ a: iA.people, b: iB.people }));

  // ── SAME LIFE: the people's lines on both screens over ~40 s ──
  const CLR = `${RT}.then(m => { m.SHARE_STATS.said.length = 0; m.SHARE_STATS.fired.length = 0; return true; })`;
  await g(CLR); await B.game(CLR);
  await sleep(40000);
  // the beats that fired (timer # : beat #) — the same moments on both screens (the window's ends may differ by one)
  const fA = await g(`${RT}.then(m => m.SHARE_STATS.fired.slice())`), fB = await B.game(`${RT}.then(m => m.SHARE_STATS.fired.slice())`);
  const both = fA.filter(x => fB.includes(x)), any = new Set(fA.concat(fB));
  console.log(`   SAME BEATS: A ${fA.length} · B ${fB.length} · in common ${both.length} of ${any.size}`);
  t.check("🏠 the room's moments fire on the same world-clock beats on both screens", both.length >= 4 && both.length >= any.size * 0.75, JSON.stringify({ fA, fB }));
  const sA = await g(SAID), sB = await B.game(SAID);
  // (the two lists are read a moment apart: compare the longest run of lines both screens heard in the same order)
  const ka = sA.map(x => x.join("|")), kb = sB.map(x => x.join("|"));
  let run = 0;
  for (let i = 0; i < ka.length; i++) for (let j = 0; j < kb.length; j++) { let n = 0; while (i + n < ka.length && j + n < kb.length && ka[i + n] === kb[j + n]) n++; run = Math.max(run, n); }
  console.log(`   SAME LIFE: A heard ${sA.length} lines, B ${sB.length} · the longest run in the same order: ${run}`);
  t.check("🏠 the room's people say the same lines in the same order on both screens (world-clock beats, the room's dice)", run >= Math.min(8, Math.min(sA.length, sB.length) - 2), JSON.stringify({ run, a: sA.slice(-6), b: sB.slice(-6) }));

  // ── SEEN: A talks to someone → B sees that person turn to her and talk ──
  const who = await g(`${RT}.then(m => { const rt = m.current(); const h = rt.hots.find(h => h.who && rt.byId[h.who]); if (!h) return null; rt.use(h); return h.who; })`);
  t.check("A uses a hotspot with a person in it", !!who, String(who));
  const seen = await B.until(`${RT}.then(m => { const rt = m.current(); const q = rt && rt.byId[${JSON.stringify(who)}]; return !!(q && q.rxT > 0); })`, "B: that person turns and talks", 15000);
  const rx = { A: await g(`import("./js/features/together/rooms.js").then(m => Object.assign({}, m.rxDebug))`), B: await B.game(`import("./js/features/together/rooms.js").then(m => Object.assign({}, m.rxDebug))`) };
  t.check("🏠 SEEN: A talks to someone in the room → on B's screen they turn and talk too", seen && rx.B.got >= 1, JSON.stringify(rx));
  t.check("…for one room event (no streaming)", rx.A.sent === 1, JSON.stringify(rx));
  await t.shot("sharedrooms-A");
  await B.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", "sharedrooms-B.png") }).catch(() => { });
}
