// 🕐 THE PARTY CLOCK (ci/partyclock) — two real pages against the LOCAL relay (server/local-relay.js on a private port;
// never production), with the EVERYONE feature on too:
//   WORLD    both pages take the party clock from the RELAY's clock (pinged on the party socket) + the host's base (H.wb)
//            — the same base on both; the pings stay cheap (a handful, then one a minute)
//   AGREE    the party clock agrees across the two screens to a few ms (party clock − wall time, 5 readings each)
//   WAIT     a guest whose clock hasn't settled holds the host's start: "⏳ Getting everyone in sync…", nothing starts;
//            once she's settled it starts by itself — and the start never needed the 8 s safety valve
//   GO       the race's GO is the same scheduled moment on both, never early
// (party.js keeps the old path — no world clock: the echo against the host — with the same ≤ 30 ms start check.)
const path = require("path");
const { waitOn, startRelay, guestPage } = require("../lib/party3d.js");
const PORT = 25000 + (process.pid % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = `&enable=multiplayer,party,atmos,play&mpurl=${encodeURIComponent(URL)}`;
const OFFSET = `(() => { let a = 0; for (let i = 0; i < 5; i++) a += ctx.party.clock() - (performance.timeOrigin + performance.now()); return a / 5; })()`;
const INFO = `(i => ({ world: i.world, settled: i.settled, wb: i.wb, samples: i.samples, srv: i.srv, srvRtt: Math.round(i.srvRtt), pings: i.srvPings }))(ctx.party._debug.clockInfo())`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: "partyclock",
  viewport: { width: 960, height: 540 },
  query: Q,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    const relay = await startRelay(PORT);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("party clock run threw", false, String(e && e.stack || e).slice(0, 400)); }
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
  const g = t.game;
  const hostUntil = async (code, what, ms = 90000) => { if (await waitOn(t.page, code, ms)) return true; t.check(what, false, "timed out in " + await g(`ctx.state`).catch(() => "?")); return false; };
  await g(`(ctx.party.hostParty(), true)`);
  if (!await hostUntil(`ctx.state === "partyLobby" && ctx.party.connected && ctx.party.isHost`, "host: lobby")) return;
  const code = await g(`ctx.party.code`);
  const A = await guestPage(t, "guest", { totalCoins: 50, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${Q}&party=${code}`);
  guests.push(A);
  if (!await A.until(`ctx.state === "partyLobby" && ctx.party.connected && ctx.party.host`, "guest joins from the link", 180000)) return;
  await hostUntil(`ctx.party.players.length === 2`, "two in the lobby");

  // ── WORLD: both on the world clock, the same base ──
  const W = `ctx.party._debug.clockInfo().world && ctx.party._debug.clockInfo().settled`;
  const wH = await hostUntil(W, "host: the party clock on the world clock", 60000), wA = await A.until(W, "guest: the party clock on the world clock", 60000);
  const iH = await g(INFO), iA = await A.game(INFO);
  t.check("🕐 the party clock comes from the relay's clock: the host's base reaches the guest", wH && wA && iH.wb != null && iH.wb === iA.wb, JSON.stringify({ iH, iA }));

  // ── AGREE: a few ms, read several times over a few seconds ──
  let worst = 0;
  for (let i = 0; i < 5; i++) { const a = await g(OFFSET), b = await A.game(OFFSET); worst = Math.max(worst, Math.abs(a - b)); await sleep(400); }
  t.check("🕐 both screens agree on the party clock (≤ 10 ms, 5 readings)", worst <= 10, `worst ${worst.toFixed(1)} ms`);

  // ── WAIT: a guest whose clock hasn't settled holds the start ──
  await A.game(`(ctx.party._debug.clockC.hold = true, true)`);
  await hostUntil(`!ctx.party._debug.allSettled()`, "host sees the guest's clock not settled", 20000);
  await t.L(`(() => { const b = document.getElementById("pt_act_race"); if (b) b.click(); return !!b; })()`); await sleep(250);
  await t.L(`(() => { const b = document.getElementById("pt_go"); if (b) b.click(); return !!b; })()`);
  await t.frames(30);
  const held = await g(`({ k: ctx.party.activity.k, wait: !!ctx.party._debug.P.syncWait, line: (document.getElementById("pt_status") || {}).textContent || "" })`);
  t.check("🕐 the start waits for the guest's clock — \"getting everyone in sync…\", nothing starts", held.k === "lobby" && held.wait && /in sync/.test(held.line), JSON.stringify(held));
  await A.game(`(ctx.party._debug.clockC.hold = false, true)`);
  const pages = [{ game: c => g(c), until: (c, w, ms) => hostUntil(c, w, ms) }, A];
  for (const p of pages) if (!await p.until(`ctx.state === "playing" && ctx.party._debug.P.goAt`, "race: GO", 60000)) return;
  t.check("🕐 …and once she's settled it starts by itself (not the 8 s safety valve)", !(await g(`ctx.party._debug.P.syncLate | 0`)) && !(await g(`ctx.party._debug.P.syncWait`)));

  // ── GO: the same moment on both, never early; still agreeing ──
  const gos = [await g(`ctx.party._debug.P.goAt`), await A.game(`ctx.party._debug.P.goAt`)];
  t.check("🕐 the same scheduled GO on both screens, never early", gos.every(x => x && x.t0 === gos[0].t0 && x.party >= x.t0 - 1), JSON.stringify(gos));
  const a = await g(OFFSET), b = await A.game(OFFSET);
  t.check("🕐 at the race the screens still agree (≤ 10 ms)", Math.abs(a - b) <= 10, `${Math.abs(a - b).toFixed(1)} ms`);
  // the cost: a handful of pings per page so far (6 quick + a few while unsettled), then one a minute
  const pH = (await g(INFO)).pings, pA = (await A.game(INFO)).pings;
  console.log(`   PINGS party clock: host ${pH} · guest ${pA} so far (then 1 a minute: ≈ 66 a player-hour)`);
  t.check("🕐 the relay-clock pings stay cheap (≤ 40 per page so far)", pH <= 40 && pA <= 40, JSON.stringify({ pH, pA }));
}
